-- Coonty Lakebase Postgres Schema
-- Run via Neon SQL Editor, psql "$DATABASE_URL" -f backend/schema.sql, or auto-initialized by backend/index.ts

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name TEXT NOT NULL DEFAULT 'Coonty',
  brand_tagline TEXT NOT NULL DEFAULT 'Catering · Cakes · Fresh Meals',
  hero_eyebrow TEXT NOT NULL DEFAULT 'COONTY CULINARY STUDIO',
  hero_title_prefix TEXT NOT NULL DEFAULT 'Crafted Catering,',
  hero_title_highlight TEXT NOT NULL DEFAULT 'Artisanal Cakes',
  hero_title_suffix TEXT NOT NULL DEFAULT '& Daily Meals',
  hero_subtitle TEXT NOT NULL DEFAULT 'From grand event banquets and bespoke celebration cakes to fresh chef-made meals delivered straight to your door.',
  hero_primary_btn_text TEXT NOT NULL DEFAULT 'Order Food',
  hero_secondary_btn_text TEXT NOT NULL DEFAULT 'Book Catering',
  hero_badge_text TEXT NOT NULL DEFAULT 'Freshly Made Daily',
  hero_media_url TEXT,
  hero_media_type TEXT NOT NULL DEFAULT 'image',
  trust_pillars JSONB NOT NULL DEFAULT '[{"id":"fresh","label":"Fresh Ingredients","icon":"leaf-outline"},{"id":"chefs","label":"Expert Chefs","icon":"restaurant-outline"},{"id":"custom","label":"Customizable Menus","icon":"heart-outline"},{"id":"service","label":"5-Star Service","icon":"star-outline"}]'::jsonb,
  about_eyebrow TEXT NOT NULL DEFAULT 'ABOUT COONTY',
  about_title_main TEXT NOT NULL DEFAULT 'We Cater More Than Food,',
  about_title_highlight TEXT NOT NULL DEFAULT 'We Cater Happiness',
  about_caption_text TEXT NOT NULL DEFAULT 'More than just food...',
  about_media_url TEXT,
  about_media_type TEXT NOT NULL DEFAULT 'image',
  about_story TEXT NOT NULL DEFAULT 'Coonty is a modern culinary house dedicated to creating memorable dining experiences for every occasion.',
  about_highlights JSONB NOT NULL DEFAULT '[{"id":"local","title":"Fresh & Local Ingredients","icon":"leaf-outline","tone":"sage"},{"id":"team","title":"Creative Culinary Team","icon":"ribbon-outline","tone":"warm"},{"id":"packages","title":"Flexible Packages for Every Budget","icon":"layers-outline","tone":"warm"},{"id":"delivery","title":"On-Time Delivery","icon":"time-outline","tone":"warm"}]'::jsonb,
  services_eyebrow TEXT NOT NULL DEFAULT 'OUR SERVICES',
  services_title TEXT NOT NULL DEFAULT 'Catering for Every Occasion',
  services_subtitle TEXT NOT NULL DEFAULT 'No matter the size or craving, Coonty has you covered — from full event catering and handcrafted cakes to everyday individual orders.',
  service_cards JSONB NOT NULL DEFAULT '[{"id":"event-catering","title":"Event Catering","description":"Make weddings & celebrations unforgettable with full-service dining.","imagePreset":"aboutTable","mediaType":"image","accentColor":"#613A66","actionType":"catering","targetCateringType":"Full Event Catering"},{"id":"cakes-desserts","title":"Cakes & Desserts","description":"Handcrafted celebration cakes, tarts & artisanal sweet boxes.","imagePreset":"cakesDesserts","mediaType":"image","accentColor":"#487A35","actionType":"menu","targetCategory":"cakes"},{"id":"individual-orders","title":"Individual Orders","description":"Chef-prepared daily meals & gourmet bowls delivered fresh to you.","imagePreset":"individualMeals","mediaType":"image","accentColor":"#D47B2A","actionType":"menu","targetCategory":"individual"},{"id":"corporate-private","title":"Corporate & Parties","description":"Impress colleagues & guests with tailored platters and buffets.","imagePreset":"heroCatering","mediaType":"image","accentColor":"#613A66","actionType":"catering","targetCateringType":"Corporate & Office"}]'::jsonb,
  catering_packages JSONB NOT NULL DEFAULT '[{"id":"full-event","label":"Full Event Catering","rateMin":28,"rateMax":42},{"id":"cakes-bar","label":"Custom Cakes & Dessert Bar","rateMin":10,"rateMax":18},{"id":"corporate","label":"Corporate & Office","rateMin":22,"rateMax":34},{"id":"private","label":"Private Party","rateMin":24,"rateMax":38}]'::jsonb,
  catering_guest_presets JSONB NOT NULL DEFAULT '[15,30,50,100,150]'::jsonb,
  catering_estimate_note TEXT NOT NULL DEFAULT 'Final quote includes personalized tasting options and exact menu selections.',
  catering_perks_title TEXT NOT NULL DEFAULT 'Why Cater with Coonty',
  catering_perks JSONB NOT NULL DEFAULT '["Dedicated event tasting & custom menu curation","Matching bespoke cakes, dessert bars & savory spreads","Chilled delivery, setup, and on-time hospitality team","Flexible packages for intimate dinners to 300+ guests"]'::jsonb,
  menu_eyebrow TEXT NOT NULL DEFAULT 'OUR MENU',
  menu_title_main TEXT NOT NULL DEFAULT 'A Flavor for',
  menu_title_highlight TEXT NOT NULL DEFAULT 'Every Palate',
  menu_subtitle TEXT NOT NULL DEFAULT 'From savory individual platters and catering buffets to bespoke cakes and patisserie desserts, our kitchen crafts every dish with care and dietary flexibility.',
  menu_btn_text TEXT NOT NULL DEFAULT 'View Full Menu',
  menu_collage_badge TEXT NOT NULL DEFAULT 'Fresh · Tasty · Delicious',
  menu_dietary_items JSONB NOT NULL DEFAULT '[{"id":"veg","label":"Vegetarian Options","icon":"leaf-outline"},{"id":"vegan","label":"Vegan Choices","icon":"nutrition-outline"},{"id":"gf","label":"Gluten-Free Dishes","icon":"sparkles-outline"},{"id":"custom","label":"Custom Orders","icon":"create-outline"}]'::jsonb,
  menu_collage_items JSONB NOT NULL DEFAULT '[{"id":"col-1","caption":"Individual Meals","targetCategory":"individual","imagePreset":"individualMeals","mediaType":"image"},{"id":"col-2","caption":"Cakes & Sweets","targetCategory":"cakes","imagePreset":"cakesDesserts","mediaType":"image"},{"id":"col-3","caption":"Catering Spreads","targetCategory":"catering","imagePreset":"heroCatering","mediaType":"image"}]'::jsonb,
  contact_email TEXT NOT NULL DEFAULT 'hello@coonty.com',
  whatsapp_number TEXT NOT NULL DEFAULT '264810000000',
  kitchen_hours TEXT NOT NULL DEFAULT 'Mon–Sun · 8:00 AM – 9:00 PM',
  delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 4.50,
  currency_symbol TEXT NOT NULL DEFAULT '$',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS specials (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  badge_text TEXT NOT NULL DEFAULT 'LIMITED SPECIAL',
  description TEXT NOT NULL DEFAULT '',
  original_price NUMERIC(10, 2),
  promo_price NUMERIC(10, 2) NOT NULL,
  media_url TEXT,
  media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS menu_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('individual', 'cakes', 'catering')),
  price NUMERIC(10, 2) NOT NULL,
  unit TEXT NOT NULL DEFAULT 'per item',
  description TEXT NOT NULL DEFAULT '',
  servings TEXT NOT NULL DEFAULT '1 Person',
  prep_time TEXT NOT NULL DEFAULT '30 min',
  image_url TEXT,
  video_url TEXT,
  dietary_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  popular BOOLEAN NOT NULL DEFAULT FALSE,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  customizable_hint TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL DEFAULT '',
  customer_email TEXT NOT NULL DEFAULT '',
  fulfillment TEXT NOT NULL CHECK (fulfillment IN ('delivery', 'pickup')),
  address TEXT NOT NULL DEFAULT '',
  items_json JSONB NOT NULL,
  subtotal NUMERIC(10, 2) NOT NULL,
  delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total NUMERIC(10, 2) NOT NULL,
  send_channel TEXT NOT NULL DEFAULT 'whatsapp' CHECK (send_channel IN ('whatsapp', 'email')),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS catering_inquiries (
  id TEXT PRIMARY KEY,
  service_type TEXT NOT NULL,
  guest_count INTEGER NOT NULL,
  event_date TEXT NOT NULL DEFAULT 'Flexible date',
  customer_name TEXT NOT NULL,
  contact TEXT NOT NULL,
  customer_email TEXT NOT NULL DEFAULT '',
  dietary_needs JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT NOT NULL DEFAULT '',
  estimated_range TEXT NOT NULL DEFAULT '',
  send_channel TEXT NOT NULL DEFAULT 'whatsapp' CHECK (send_channel IN ('whatsapp', 'email')),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Confirmed', 'Declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
