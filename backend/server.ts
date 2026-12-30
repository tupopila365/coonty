import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { serve } from '@hono/node-server';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Load environment variables from project root (.env.local takes priority over .env)
dotenv.config({ path: path.join(rootDir, '.env.local') });
dotenv.config({ path: path.join(rootDir, '.env') });

// Dynamic import AFTER dotenv so DATABASE_URL is available when Pool initializes
const { default: app } = await import('./index.ts');

const port = Number(process.env.API_PORT || 4000);

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`Coonty API running at http://localhost:${info.port}`);
    console.log(`Health check: http://localhost:${info.port}/api/health`);
  }
);
