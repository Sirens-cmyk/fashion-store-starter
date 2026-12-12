# Store API starter

FastAPI + PostgreSQL backend foundation for one independent store deployment.

## Environment
Create a private `.env` from `.env.example`. Set strong random values for `JWT_SECRET` and `POSTGRES_PASSWORD`; create an Argon2 password hash for the admin and set `ADMIN_PASSWORD_HASH`. Never commit real secrets.

Required variables:
- `DATABASE_URL=postgresql+psycopg://store:CHANGE_ME@db:5432/store`
- `JWT_SECRET=long-random-secret`
- `ADMIN_EMAIL=owner@example.com`
- `ADMIN_PASSWORD_HASH=...`
- `POSTGRES_DB=store`, `POSTGRES_USER=store`, `POSTGRES_PASSWORD=...`
- `APP_ENV=development`, `CORS_ORIGINS=https://your-domain.example`

## Start locally
`docker compose up --build`

API docs in development: `/docs`; health: `/health`.

## Important
This is a backend foundation, not a production-complete commerce service. Before production: add Alembic migrations, rate limiting, audit logs, CSRF/session strategy as appropriate, file storage with validation, customer/order/cart flows, inventory reservation, shipping/tax rules, tested payment-provider adapter with signed callback verification, email/SMS notifications, backup/restore drills, monitoring and security tests. Do not expose port 5432 publicly. Restrict CORS to the store domain. Use HTTPS at the reverse proxy.
