# Nemara Admin

Standalone administration app for the Nemara storefront.

## Local development
1. Copy `.env.example` to `.env.local`.
2. Set the Supabase project URL and publishable key.
3. Run `npm install` and `npm run dev`.

## Security
- The browser uses only the Supabase publishable key.
- Never add a service-role or secret key to this app.
- A signed-in user must also have an active row in `public.store_admins`.
- Database RLS policies remain the final authorization boundary.

## Deployment
This app is deployed as a separate Vercel project named `nemara-admin`, using this directory as its Root Directory. It shares the Nemara Supabase project with the storefront but has its own deployment and interface.
