# Souq Auto

UAE marketplace for car accessories (spare parts later): customers, sellers and a super admin.

- **Stack:** Next.js (App Router) · Supabase (Postgres, auth, storage) · Vercel
- **Customer app:** installable web app (PWA) — Welcome, add vehicle, home, category, product, checkout, order tracking
- **Database:** `supabase/migrations` — schema, security rules (RLS), starter data

## Run locally

```bash
cp .env.example .env.local   # add the Supabase URL and publishable key
npm install
npm run dev
```

Without Supabase settings the app runs on the sample catalogue in `src/lib/sample.ts`.

## Login (mobile OTP)

Supabase → Authentication → Sign In / Providers → **Phone**. Until a real SMS provider is connected,
add test numbers there as `971XXXXXXXXX=555555` — those log in with code `555555` and no SMS is sent.

## Light and dark mode

Account → Appearance: **Auto** (follows the phone), **Light** or **Dark**. Colours are CSS variables in
`src/app/globals.css` (`--c-*`); use the theme classes (`bg-surface`, `text-fg`, `text-muted`, `bg-gold`, `text-ok`,
`text-bad`…) rather than fixed colours so new screens follow both themes. Parts that sit on photos use `scheme-dark`.

## Seller panel

`/seller` — dashboard, orders (accept → pack → courier → delivered; pickup: ready → collected), products
(photos, price, stock, fitting price, which cars it fits), and shop details. New shops register at `/seller/join`
and start as *in review* on the Starter plan. Products a seller adds go to *in review* until the marketplace approves
them. The test number is the owner of **Al Noor Car Accessories** with demo orders.

## Super admin panel

`/admin` — only accounts with `profiles.role = 'super_admin'` get in (everyone else sees "not found").
Overview, Review (products, new shops, car fits), Sellers (approve, pause, plan & commission), Orders, and Billing
(monthly plan invoices with `admin_create_invoices`, payouts of delivered orders with `admin_create_payouts`).

## Product import (Excel / CSV)

Seller panel → Products → **Import**, or Admin → Sellers → a shop → **Import from Excel**. Upload .xlsx or .csv,
match the columns, check every row (problems shown in red and skipped), then import in batches of 200.
Products are matched by SKU: an existing SKU gets the new price, stock and details. New products from a seller go to
review; the admin's imports go live straight away. "Fits cars" reads text like `Toyota Hilux 2018-2026; Nissan Patrol`.

## Shops created by the admin

Admin → Sellers → **Add shop** sets up a business with plan, commission and the owner's mobile number. When the owner
logs in with that number, the shop is linked to them (`claim_invited_shops`).

## Customer reviews

After delivery, customers rate each item (1–5 stars + comment) on the order page (`submit_review`). Product and shop
ratings follow the visible reviews. Admin → Review → Customer reviews can hide a review.

## Roadmap (phase 1)

1. Customer app ✅ — installable, splash screen, tab bar
2. Login with mobile OTP ✅, orders saved to the database (`place_order`) ✅
3. Seller panel ✅ — dashboard, orders, products with photos and fitment, shop details; payouts later
4. Super admin ✅ — review queue, sellers, orders, plan invoices and payouts
