# Fashion Store Master Template

Reusable Persian/RTL storefront starter. The NEMARA demo branch remains separate and unchanged.

## Branches
- `feature/full-store-foundation`: public-facing NEMARA demo.
- `product/master-template-v1`: reusable master template and backend foundation.

## Supabase demo project
- Project: `nemara-store-demo`
- Region: `eu-central-1` (Frankfurt)
- Project ref: `ucbtvjjiwebsbwcwrzbw`
- API URL: `https://ucbtvjjiwebsbwcwrzbw.supabase.co`
- The publishable key is intentionally not committed. Copy it from Supabase Project Settings > API Keys into `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Never expose a `service_role` or secret key in browser code or Git.

Database schema has been initialized and RLS enabled on all application tables: store_settings, store_admins, categories, products, banners, ad_campaigns, orders, order_items. Initial NEMARA settings row is seeded. A follow-up migration combines read/admin policies and adds the missing order_items product index.

## Local frontend
```bash
npm install
npm run dev
npm run build
```
Set Vite variables in local `.env.local` (not committed):
`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.

## Backend foundation
FastAPI + SQLAlchemy + PostgreSQL is included under `backend/`. Docker Compose starts a separate PostgreSQL/API stack for a client VPS deployment. This is an alternative deployment mode; it is not automatically synchronized with Supabase.

## Client deployment modes
- `DEMO_SUPABASE`: this NEMARA Supabase project for demo/testing only.
- `CLIENT_VPS`: separate PostgreSQL and API per customer.
- `CLIENT_SUPABASE`: separate Supabase project per customer.

Do not share one database between unrelated client stores. Each customer gets an independent project/database, credentials, domain, and storage.

## Not yet production-ready
- Frontend Supabase client and a first admin UI slice are connected on the demo branch. Product, banner, ad campaign, store settings, and order-list screens are present; production validation is still required.
- The first owner account has been created in Supabase Auth and assigned in `store_admins` for the demo project.
- Storage bucket and upload policies still need to be provisioned through Storage API/Dashboard.
- Product image upload, order creation/checkout, payment provider callbacks, stock reservation, customer accounts, email/SMS, shipping/tax, backup restore tests, observability and end-to-end security tests remain to be implemented.
- No real payment is enabled. Orders are not live checkout.
- Do not use fake trust badges or payment marks.

## Production gate
Treat as an initialized database + reusable code foundation, not a finished production ecommerce platform, until the remaining items above are implemented and tested.
