# Unfelt store

Next.js store for wearunfelt.com (bamboo viscose boxer briefs) with Stripe embedded checkout, an orders admin,
one-click post-purchase add-ons, and a private media library with unique,
expiring links. Runs on Vercel.

## How it works

| Part | Where |
| --- | --- |
| Store pages, cart drawer, bundles, bumps | `src/views`, `src/store` (products, pack tiers, sale, stock, bumps and post-purchase offers in `src/store/catalog.ts`) |
| Photos (Higgsfield) | `src/media.ts` |
| Checkout (Stripe Payment Element, Apple Pay / Google Pay, Link) | `src/views/checkout.tsx` |
| Server-side pricing and orders | `src/lib/orders.ts` (the browser's prices are never trusted) |
| Stripe webhook (marks orders paid, refunds, disputes) | `src/app/api/stripe/webhook/route.ts` |
| One-click add-ons after payment | `src/views/offer.tsx`, `src/app/api/upsell/route.ts` |
| Admin (orders, shipping, CSV, media, subscribers) | `/admin` |
| Private download links | `/d/<token>` (`src/app/d/[token]/route.ts`) |
| Digital products (files a buyer receives) | `src/lib/digital.ts` |

Card details go straight from the browser to Stripe. This site never sees or
stores card numbers.

## Settings (Vercel > Project > Settings > Environment Variables)

See `.env.example` for the full list with notes.

| Name | Where to get it |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://wearunfelt.com` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe > Developers > API keys (`pk_test_...`, later `pk_live_...`) |
| `STRIPE_SECRET_KEY` | Stripe > Developers > API keys (`sk_test_...`, later `sk_live_...`) |
| `STRIPE_WEBHOOK_SECRET` | Stripe > Developers > Webhooks > your endpoint > Signing secret |
| `DATABASE_URL` | Added automatically when you create a Neon Postgres database in Vercel > Storage |
| `ADMIN_PASSWORD` | Choose a long password for /admin |
| `ADMIN_SESSION_SECRET` | Any long random text (32+ characters) |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Cloudflare R2 bucket and API token (media library) |

After changing settings, redeploy (Deployments > ... > Redeploy).

The database tables are created automatically the first time the site uses
the database.

## Stripe webhook

Stripe > Developers > Webhooks > Add endpoint

- URL: `https://wearunfelt.com/api/stripe/webhook`
- Events: `payment_intent.succeeded`, `payment_intent.payment_failed`,
  `charge.refunded`, `charge.dispute.created`

Copy the signing secret into `STRIPE_WEBHOOK_SECRET`. Do this once in test
mode and again in live mode (each has its own secret).

Also in Stripe: Settings > Payment methods (turn on Apple Pay, Google Pay,
Link), Settings > Payment methods > Apple Pay > add `wearunfelt.com`, and
Settings > Customer emails > turn on successful payment receipts.

## Cloudflare R2 (media library)

1. Cloudflare > R2 > Create bucket `unfelt-media` (keep it private).
2. R2 > Manage API tokens > Create token with Object Read & Write on that bucket.
   Use the Access Key ID, Secret Access Key and the S3 endpoint it shows.
3. Bucket > Settings > CORS policy, so the admin can upload from the browser:

```json
[{ "AllowedOrigins": ["https://wearunfelt.com"], "AllowedMethods": ["PUT"], "AllowedHeaders": ["content-type"], "MaxAgeSeconds": 3600 }]
```

## Testing in Stripe test mode

Card `4242 4242 4242 4242`, any future date, any CVC. `4000 0025 0000 3155`
tests 3-D Secure. Check the order appears in /admin, then try an add-on on the
offer page and a refund from the Stripe dashboard.

## Going live checklist

- Stripe account fully verified under BluePrintCommerce LLC (the company named in the site footer and policies), with the business
  website set to wearunfelt.com and a statement descriptor like LITTLEWHYS.
- Live keys and the live webhook secret in Vercel, redeploy.
- Policies (Shipping, Refund, Terms, Privacy) in `src/store/legal.tsx` match
  how you actually ship and refund, and the support email is a real inbox.
- Reviews stay hidden until you have real ones (`showReviews` in `catalog.ts`).

## Local development

```bash
npm install
cp .env.example .env.local   # fill in test keys and a database URL
npm run dev
```

Stripe CLI for local webhooks: `stripe listen --forward-to localhost:3000/api/stripe/webhook`

## Editing the store (no code knowledge needed for these)

All in `src/store/catalog.ts`:

- `STORE`: company name, address, phone and support hours (shown in the footer and every policy), support email, free-shipping threshold, shipping fee, 3PL same-day cutoff, guarantee days.
- `SALE`: a real, time-limited sale. Its code is applied automatically until `endsAt`, then the banner and discount switch off by themselves. Set `endsAt: ""` to turn it off.
- `PRODUCTS`: names, copy, pack tiers and prices, colors, photos.
- `STOCK`: units per size. Put your real 3PL counts here; the site only shows "Only X left" when a size is at or below `LOW_STOCK`.
- `REVIEWS`: add real customer reviews here. The reviews section stays hidden while the list is empty.
- `BUMPS` and `planFunnel`: checkout bump offers and the one-click offers after payment.

Honest-urgency rules this store follows (Stripe and Meta both penalize fake urgency): countdowns only point at a real end time (the sale end, or the 3PL's daily cutoff), stock warnings come from `STOCK`, and no review counts, customer counts or press logos are shown unless they are real.
