# Aura Jewellery

## Start it
1. Install Node.js 20 or 22 (nodejs.org) and Docker Desktop (docker.com). Start Docker Desktop.
2. Unzip, then open a terminal in the `aura-jewellery` folder (the one with package.json).
3. `npm install`
4. Copy `.env.example` to `.env` (Windows: `copy .env.example .env`, Mac/Linux: `cp .env.example .env`). Change `JWT_SECRET` to a long random string.
5. `docker compose up -d` (starts PostgreSQL), then wait about 10 seconds.
6. `npm run setup` (creates the tables and sample data)
7. `npm run dev`, then open http://localhost:3000

No Docker? Create a free PostgreSQL database (for example on Neon), put its connection string in `DATABASE_URL`, and skip step 5.

Admin login (API only): admin@aura.com / Admin@123. The sample customers use the same password.
Change or delete these accounts before going live.

## Folders
- src/app: pages and API routes
- src/components, src/lib: shared UI, database, login helpers
- prisma: schema.prisma, schema.sql, seed.sql
- public/products: put product photos here, named as in seed.sql

If you edit schema.prisma, update schema.sql too (or use `npx prisma db push`).

## Deploy
Netlify or Vercel: set DATABASE_URL (a hosted database) and JWT_SECRET, then run `npm run setup` once against that database.

## Admin and accounts
- Admin sign in: /admin/login. Dashboard: /admin. Customers: /login and /account.
- Passwords are stored hashed in the User table.
- Product photos: paste a full image URL, or a /products/file.jpg path for files you add to public/products.

## Updating a site that is already live
Back up the database, deploy this code with the same DATABASE_URL and JWT_SECRET. No table changes are needed
if your database came from the previous zip. Do not run `npm run setup` on it.

## Version 3: lockout, coupons, image upload
Before deploying, back up the database, then run `npm run setup` once with DATABASE_URL pointing at it.
On an existing database this keeps your data and only adds the Image table and two Order columns.
This replaces the earlier "do not run setup" note.

## Version 4: logo and password reset
The build now applies database updates itself (never sample data).
Password reset: set SITE_URL, RESEND_API_KEY and MAIL_FROM (see .env.example) on your host. MAIL_FROM must use a domain verified in Resend.

## Version 5: cart, payments, messages, search, wishlist, policies
Settings (see .env.example): RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, STORE_EMAIL.
Razorpay webhook: https://your-site.com/api/payments/webhook, event order.paid.
