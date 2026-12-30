// Neon Infrastructure-as-Code configuration for Coonty
// Run `neon login --profile DEFAULT` then `neon init` & `neon deploy` to provision:
// - Lakebase Postgres database
// - Neon Auth (Managed Better Auth for Admin Login)
// - Neon Object Storage bucket (`coonty-media`) for dish/cake photos & videos
// - Neon Function (`coontyapi`) serving the Hono REST API + Resend emails

export default {
  auth: true,
  buckets: {
    'coonty-media': {
      access: 'public_read' as const,
    },
  },
  functions: {
    coontyapi: {
      name: 'Coonty Backend API',
      source: 'backend/index.ts',
    },
  },
};
