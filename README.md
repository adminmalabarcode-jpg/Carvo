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

## Roadmap (phase 1)

1. Customer app ✅ — installable, splash screen, tab bar
2. Login with mobile OTP ✅, orders saved to the database (`place_order`) ✅
3. Seller panel: products, stock, orders, payouts
4. Super admin: sellers, plans & billing, fitment review
