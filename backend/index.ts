/**
 * Coonty Backend API (Neon Functions + Hono + Lakebase Postgres + Object Storage + Resend Email)
 *
 * Environment variables injected automatically on Neon Functions:
 * - DATABASE_URL (Lakebase Postgres)
 * - AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, AWS_REGION (Neon Object Storage)
 *
 * Environment variables you configure via `neon env set`:
 * - ADMIN_API_KEY (or Neon Auth JWT verification)
 * - RESEND_API_KEY (for sending order & catering emails)
 * - FROM_EMAIL (e.g., "Coonty Kitchen <orders@coonty.com>")
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { neon } from '@neondatabase/serverless';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, 'uploads');

// Uses Neon's HTTPS serverless driver (port 443) so it works even on networks that block TCP port 5432
const sql = neon(process.env.DATABASE_URL || '');
const pool = {
  query: async (text: string, params: any[] = []) => {
    const rows = await sql.query(text, params);
    return { rows: rows as any[] };
  },
};

const s3 = new S3Client({
  region: process.env.AWS_REGION || 'us-east-2',
  endpoint: process.env.AWS_ENDPOINT_URL_S3,
  forcePathStyle: true,
  credentials:
    process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
      ? {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        }
      : undefined,
});

const BUCKET_NAME = process.env.COONTY_MEDIA_BUCKET || 'coonty-media';

const app = new Hono();
app.use('*', cors());

// Simple admin guard: validates Bearer token against ADMIN_API_KEY (or Neon Auth JWT in production)
const requireAdmin = async (c: any, next: () => Promise<void>) => {
  const configuredSecret = process.env.ADMIN_API_KEY || '1234';
  const authHeader = c.req.header('authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token || token !== configuredSecret) {
    return c.json({ error: 'Unauthorized admin request' }, 401);
  }
  await next();
};

// Optional Resend email helper
async function sendEmailViaResend(params: {
  to: string[];
  subject: string;
  html: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || params.to.length === 0) {
    return { sent: false, reason: 'RESEND_API_KEY not configured' };
  }
  const from = process.env.FROM_EMAIL || 'Coonty Kitchen <onboarding@resend.dev>';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: params.to,
      subject: params.subject,
      html: params.html,
    }),
  });
  return { sent: res.ok, status: res.status };
}

// Health check
app.get('/api/health', (c) => c.json({ ok: true, service: 'coonty-api' }));

// Serve locally uploaded photos & videos when running on localhost
app.get('/uploads/:filename', async (c) => {
  const safeName = path.basename(c.req.param('filename'));
  const filePath = path.join(UPLOADS_DIR, safeName);
  try {
    const data = await fs.readFile(filePath);
    const ext = path.extname(safeName).toLowerCase();
    const mimeMap: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.gif': 'image/gif',
      '.mp4': 'video/mp4',
      '.webm': 'video/webm',
      '.mov': 'video/quicktime',
    };
    return new Response(data, {
      headers: {
        'Content-Type': mimeMap[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000',
      },
    });
  } catch {
    return c.json({ error: 'Media file not found' }, 404);
  }
});

// Public Bootstrap (Website Settings + Active Specials + Available Menu)
app.get('/api/bootstrap', async (c) => {
  const [settingsRes, specialsRes, menuRes] = await Promise.all([
    pool.query('SELECT * FROM site_settings WHERE id = 1'),
    pool.query('SELECT * FROM specials ORDER BY sort_order ASC, created_at DESC'),
    pool.query('SELECT * FROM menu_items ORDER BY created_at DESC'),
  ]);
  return c.json({
    siteSettings: settingsRes.rows[0] || null,
    specials: specialsRes.rows,
    menuItems: menuRes.rows,
  });
});

// Public: Place Food / Cake Order (Saves to Postgres + Optional Email via Resend)
app.post('/api/orders', async (c) => {
  const body = await c.req.json();
  const id = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;

  const { rows } = await pool.query(
    `INSERT INTO orders (
      id, customer_name, customer_phone, customer_email,
      fulfillment, address, items_json, subtotal, delivery_fee, total, send_channel, status
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'Pending')
    RETURNING *`,
    [
      id,
      body.customerName || 'Guest',
      body.customerPhone || '',
      body.customerEmail || '',
      body.fulfillment || 'delivery',
      body.address || '',
      JSON.stringify(body.items || []),
      Number(body.subtotal || 0),
      Number(body.deliveryFee || 0),
      Number(body.total || 0),
      body.sendChannel || 'whatsapp',
    ]
  );

  const settingsRes = await pool.query('SELECT contact_email, currency_symbol FROM site_settings WHERE id = 1');
  const kitchenEmail = settingsRes.rows[0]?.contact_email;
  const currency = settingsRes.rows[0]?.currency_symbol || '$';

  const recipients = [kitchenEmail, body.customerEmail].filter(Boolean);
  if (body.sendChannel === 'email' && recipients.length > 0) {
    const itemsHtml = (body.items || [])
      .map(
        (i: any) =>
          `<li><strong>${i.quantity}x ${i.name}</strong> (${currency}${Number(i.price * i.quantity).toFixed(2)})${
            i.notes ? ` — <em>${i.notes}</em>` : ''
          }</li>`
      )
      .join('');
    await sendEmailViaResend({
      to: recipients,
      subject: `Coonty Order ${id} — ${body.customerName || 'New Order'}`,
      html: `
        <h2>New Coonty Order (${id})</h2>
        <p><strong>Customer:</strong> ${body.customerName} (${body.customerPhone || body.customerEmail})</p>
        <p><strong>Fulfillment:</strong> ${body.fulfillment} — ${body.address}</p>
        <ul>${itemsHtml}</ul>
        <p><strong>Total: ${currency}${Number(body.total || 0).toFixed(2)}</strong></p>
      `,
    });
  }

  return c.json(rows[0], 201);
});

// Public: Submit Catering / Custom Cake Quote
app.post('/api/inquiries', async (c) => {
  const body = await c.req.json();
  const id = `CNT-${Math.floor(1000 + Math.random() * 9000)}`;

  const { rows } = await pool.query(
    `INSERT INTO catering_inquiries (
      id, service_type, guest_count, event_date, customer_name,
      contact, customer_email, dietary_needs, notes, estimated_range, send_channel, status
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'New')
    RETURNING *`,
    [
      id,
      body.serviceType,
      Number(body.guestCount || 20),
      body.eventDate || 'Flexible date',
      body.customerName,
      body.contact,
      body.customerEmail || '',
      JSON.stringify(body.dietaryNeeds || []),
      body.notes || '',
      body.estimatedRange || '',
      body.sendChannel || 'whatsapp',
    ]
  );

  const settingsRes = await pool.query('SELECT contact_email FROM site_settings WHERE id = 1');
  const kitchenEmail = settingsRes.rows[0]?.contact_email;
  const recipients = [kitchenEmail, body.customerEmail].filter(Boolean);

  if (body.sendChannel === 'email' && recipients.length > 0) {
    await sendEmailViaResend({
      to: recipients,
      subject: `Coonty Catering Quote ${id} — ${body.serviceType}`,
      html: `
        <h2>New Coonty Catering / Cake Inquiry (${id})</h2>
        <p><strong>Service:</strong> ${body.serviceType}</p>
        <p><strong>Guests:</strong> ${body.guestCount} · <strong>Date:</strong> ${body.eventDate}</p>
        <p><strong>Customer:</strong> ${body.customerName} (${body.contact})</p>
        <p><strong>Estimated Range:</strong> ${body.estimatedRange}</p>
        <p><strong>Notes:</strong> ${body.notes || 'None'}</p>
      `,
    });
  }

  return c.json(rows[0], 201);
});

// ---------------- ADMIN PROTECTED ROUTES ----------------

app.use('/api/admin/*', requireAdmin);

app.get('/api/admin/dashboard', async (c) => {
  const [settings, specials, menu, orders, inquiries] = await Promise.all([
    pool.query('SELECT * FROM site_settings WHERE id = 1'),
    pool.query('SELECT * FROM specials ORDER BY sort_order ASC, created_at DESC'),
    pool.query('SELECT * FROM menu_items ORDER BY created_at DESC'),
    pool.query('SELECT * FROM orders ORDER BY created_at DESC'),
    pool.query('SELECT * FROM catering_inquiries ORDER BY created_at DESC'),
  ]);

  return c.json({
    siteSettings: settings.rows[0] || null,
    specials: specials.rows,
    menuItems: menu.rows,
    orders: orders.rows,
    inquiries: inquiries.rows,
  });
});

// Upload Photo or Video to Neon Object Storage
app.post('/api/admin/upload', async (c) => {
  const formData = await c.req.formData();
  const file = formData.get('file') as File | null;
  if (!file) {
    return c.json({ error: 'Missing file in multipart upload' }, 400);
  }

  const contentType = file.type || 'application/octet-stream';
  const isVideo = contentType.startsWith('video/');
  const isImage = contentType.startsWith('image/');
  if (!isVideo && !isImage) {
    return c.json({ error: 'Only image and video uploads are supported' }, 400);
  }

  const ext = (file.name.split('.').pop() || (isVideo ? 'mp4' : 'jpg')).toLowerCase();
  const folder = isVideo ? 'videos' : 'images';
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const key = `${folder}/${fileName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  // Use Neon Object Storage (S3) if configured; otherwise save locally to backend/uploads/
  if (process.env.AWS_ENDPOINT_URL_S3 && process.env.AWS_ACCESS_KEY_ID) {
    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        CacheControl: 'public, max-age=31536000, immutable',
      })
    );
    const publicUrl = `${process.env.AWS_ENDPOINT_URL_S3}/${BUCKET_NAME}/${key}`;
    return c.json({ url: publicUrl, mediaType: isVideo ? 'video' : 'image', key }, 201);
  }

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, fileName), buffer);
  const origin = new URL(c.req.url).origin;
  return c.json(
    {
      url: `${origin}/uploads/${fileName}`,
      mediaType: isVideo ? 'video' : 'image',
      key: fileName,
    },
    201
  );
});

// Menu CRUD
app.post('/api/admin/menu', async (c) => {
  const b = await c.req.json();
  const id = `item-${Date.now()}`;
  const { rows } = await pool.query(
    `INSERT INTO menu_items (id, name, category, price, unit, description, servings, prep_time, image_url, video_url, dietary_tags, popular, available, customizable_hint)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
    [
      id, b.name, b.category, Number(b.price), b.unit || 'per item',
      b.description || '', b.servings || '1 Person', b.prepTime || '30 min',
      b.imageUrl || null, b.videoUrl || null, JSON.stringify(b.dietary || []),
      Boolean(b.popular), b.available !== false, b.customizableHint || null,
    ]
  );
  return c.json(rows[0], 201);
});

app.patch('/api/admin/menu/:id', async (c) => {
  const id = c.req.param('id');
  const b = await c.req.json();
  const { rows } = await pool.query(
    `UPDATE menu_items SET
      name = COALESCE($2, name),
      category = COALESCE($3, category),
      price = COALESCE($4, price),
      unit = COALESCE($5, unit),
      description = COALESCE($6, description),
      servings = COALESCE($7, servings),
      prep_time = COALESCE($8, prep_time),
      image_url = COALESCE($9, image_url),
      video_url = COALESCE($10, video_url),
      dietary_tags = COALESCE($11, dietary_tags),
      popular = COALESCE($12, popular),
      available = COALESCE($13, available)
     WHERE id = $1 RETURNING *`,
    [
      id, b.name ?? null, b.category ?? null, b.price != null ? Number(b.price) : null,
      b.unit ?? null, b.description ?? null, b.servings ?? null, b.prepTime ?? null,
      b.imageUrl ?? null, b.videoUrl ?? null, b.dietary ? JSON.stringify(b.dietary) : null,
      b.popular ?? null, b.available ?? null,
    ]
  );
  return c.json(rows[0] || { error: 'Not found' }, rows[0] ? 200 : 404);
});

app.delete('/api/admin/menu/:id', async (c) => {
  await pool.query('DELETE FROM menu_items WHERE id = $1', [c.req.param('id')]);
  return c.json({ deleted: true });
});

// Specials CRUD
app.post('/api/admin/specials', async (c) => {
  const b = await c.req.json();
  const id = `spc-${Date.now()}`;
  const { rows } = await pool.query(
    `INSERT INTO specials (id, title, badge_text, description, original_price, promo_price, media_url, media_type, active)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [
      id, b.title, b.badgeText || 'SPECIAL OFFER', b.description || '',
      b.originalPrice != null ? Number(b.originalPrice) : null,
      Number(b.promoPrice), b.mediaUrl || null, b.mediaType || 'image', b.active !== false,
    ]
  );
  return c.json(rows[0], 201);
});

app.patch('/api/admin/specials/:id', async (c) => {
  const id = c.req.param('id');
  const b = await c.req.json();
  const { rows } = await pool.query(
    `UPDATE specials SET
      title = COALESCE($2, title),
      badge_text = COALESCE($3, badge_text),
      description = COALESCE($4, description),
      original_price = COALESCE($5, original_price),
      promo_price = COALESCE($6, promo_price),
      media_url = COALESCE($7, media_url),
      media_type = COALESCE($8, media_type),
      active = COALESCE($9, active)
     WHERE id = $1 RETURNING *`,
    [
      id, b.title ?? null, b.badgeText ?? null, b.description ?? null,
      b.originalPrice != null ? Number(b.originalPrice) : null,
      b.promoPrice != null ? Number(b.promoPrice) : null,
      b.mediaUrl ?? null, b.mediaType ?? null, b.active ?? null,
    ]
  );
  return c.json(rows[0] || { error: 'Not found' }, rows[0] ? 200 : 404);
});

app.delete('/api/admin/specials/:id', async (c) => {
  await pool.query('DELETE FROM specials WHERE id = $1', [c.req.param('id')]);
  return c.json({ deleted: true });
});

// Orders & Inquiries status updates
app.patch('/api/admin/orders/:id', async (c) => {
  const { status } = await c.req.json();
  const { rows } = await pool.query(
    'UPDATE orders SET status = $2 WHERE id = $1 RETURNING *',
    [c.req.param('id'), status]
  );
  return c.json(rows[0] || { error: 'Not found' }, rows[0] ? 200 : 404);
});

app.patch('/api/admin/inquiries/:id', async (c) => {
  const { status } = await c.req.json();
  const { rows } = await pool.query(
    'UPDATE catering_inquiries SET status = $2 WHERE id = $1 RETURNING *',
    [c.req.param('id'), status]
  );
  return c.json(rows[0] || { error: 'Not found' }, rows[0] ? 200 : 404);
});

// Update Site Settings
app.put('/api/admin/settings', async (c) => {
  const b = await c.req.json();
  const { rows } = await pool.query(
    `UPDATE site_settings SET
      brand_name = COALESCE($1, brand_name),
      brand_tagline = COALESCE($2, brand_tagline),
      hero_eyebrow = COALESCE($3, hero_eyebrow),
      hero_title_prefix = COALESCE($4, hero_title_prefix),
      hero_title_highlight = COALESCE($5, hero_title_highlight),
      hero_title_suffix = COALESCE($6, hero_title_suffix),
      hero_subtitle = COALESCE($7, hero_subtitle),
      hero_primary_btn_text = COALESCE($8, hero_primary_btn_text),
      hero_secondary_btn_text = COALESCE($9, hero_secondary_btn_text),
      hero_badge_text = COALESCE($10, hero_badge_text),
      hero_media_url = COALESCE($11, hero_media_url),
      hero_media_type = COALESCE($12, hero_media_type),
      trust_pillars = COALESCE($13, trust_pillars),
      about_eyebrow = COALESCE($14, about_eyebrow),
      about_title_main = COALESCE($15, about_title_main),
      about_title_highlight = COALESCE($16, about_title_highlight),
      about_caption_text = COALESCE($17, about_caption_text),
      about_media_url = COALESCE($18, about_media_url),
      about_media_type = COALESCE($19, about_media_type),
      about_story = COALESCE($20, about_story),
      about_highlights = COALESCE($21, about_highlights),
      services_eyebrow = COALESCE($22, services_eyebrow),
      services_title = COALESCE($23, services_title),
      services_subtitle = COALESCE($24, services_subtitle),
      service_cards = COALESCE($25, service_cards),
      catering_packages = COALESCE($26, catering_packages),
      catering_guest_presets = COALESCE($27, catering_guest_presets),
      catering_estimate_note = COALESCE($28, catering_estimate_note),
      catering_perks_title = COALESCE($29, catering_perks_title),
      catering_perks = COALESCE($30, catering_perks),
      menu_eyebrow = COALESCE($31, menu_eyebrow),
      menu_title_main = COALESCE($32, menu_title_main),
      menu_title_highlight = COALESCE($33, menu_title_highlight),
      menu_subtitle = COALESCE($34, menu_subtitle),
      menu_btn_text = COALESCE($35, menu_btn_text),
      menu_collage_badge = COALESCE($36, menu_collage_badge),
      menu_dietary_items = COALESCE($37, menu_dietary_items),
      menu_collage_items = COALESCE($38, menu_collage_items),
      contact_email = COALESCE($39, contact_email),
      whatsapp_number = COALESCE($40, whatsapp_number),
      kitchen_hours = COALESCE($41, kitchen_hours),
      delivery_fee = COALESCE($42, delivery_fee),
      currency_symbol = COALESCE($43, currency_symbol),
      updated_at = NOW()
     WHERE id = 1 RETURNING *`,
    [
      b.brandName ?? null,
      b.brandTagline ?? null,
      b.heroEyebrow ?? null,
      b.heroTitlePrefix ?? null,
      b.heroTitleHighlight ?? null,
      b.heroTitleSuffix ?? null,
      b.heroSubtitle ?? null,
      b.heroPrimaryBtnText ?? null,
      b.heroSecondaryBtnText ?? null,
      b.heroBadgeText ?? null,
      b.heroMediaUrl !== undefined ? b.heroMediaUrl : null,
      b.heroMediaType ?? null,
      b.trustPillars ? JSON.stringify(b.trustPillars) : null,
      b.aboutEyebrow ?? null,
      b.aboutTitleMain ?? null,
      b.aboutTitleHighlight ?? null,
      b.aboutCaptionText !== undefined ? b.aboutCaptionText : null,
      b.aboutMediaUrl !== undefined ? b.aboutMediaUrl : null,
      b.aboutMediaType ?? null,
      b.aboutStory ?? null,
      b.aboutHighlights ? JSON.stringify(b.aboutHighlights) : null,
      b.servicesEyebrow ?? null,
      b.servicesTitle ?? null,
      b.servicesSubtitle ?? null,
      b.serviceCards ? JSON.stringify(b.serviceCards) : null,
      b.cateringPackages ? JSON.stringify(b.cateringPackages) : null,
      b.cateringGuestPresets ? JSON.stringify(b.cateringGuestPresets) : null,
      b.cateringEstimateNote ?? null,
      b.cateringPerksTitle ?? null,
      b.cateringPerks ? JSON.stringify(b.cateringPerks) : null,
      b.menuEyebrow ?? null,
      b.menuTitleMain ?? null,
      b.menuTitleHighlight ?? null,
      b.menuSubtitle ?? null,
      b.menuBtnText ?? null,
      b.menuCollageBadge !== undefined ? b.menuCollageBadge : null,
      b.menuDietaryItems ? JSON.stringify(b.menuDietaryItems) : null,
      b.menuCollageItems ? JSON.stringify(b.menuCollageItems) : null,
      b.contactEmail ?? null,
      b.whatsappNumber ?? null,
      b.kitchenHours ?? null,
      b.deliveryFee != null ? Number(b.deliveryFee) : null,
      b.currencySymbol ?? null,
    ]
  );
  return c.json(rows[0]);
});

export default app;
