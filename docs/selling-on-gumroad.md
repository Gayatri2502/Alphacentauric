# Selling digital products on Gumroad

Checked against official sources on 6 Dec 2026.

## Why Gumroad (and not Lemon Squeezy)

- **Lemon Squeezy** closed to new sign-ups and stops processing on
  31 March 2027 ([wind-down FAQ](https://docs.lemonsqueezy.com/migration/faq)).
  Its successor, Stripe Managed Payments, does not accept businesses based in India.
- **Gumroad** is the merchant of record for all sales: it collects and pays sales
  tax and VAT ([help article](https://gumroad.com/help/article/121-sales-tax-on-gumroad)),
  emails the buyer a download link, and pays out to an Indian bank in INR.
- Cost: 10% + $0.50 per direct sale, plus card processing (about 2.9% + $0.30).
  A $2 e-book leaves roughly $0.94 (Gumroad's fixed $0.50 + card fee eat about half); the $9 bundle leaves roughly $7; a $79 template roughly $68.
  Gumroad's Discover marketplace takes 30% on sales it finds for you.
- Payouts: weekly/monthly to an Indian bank in INR, minimum $100 balance,
  roughly 1–3 weeks from sale to bank.

## How checkout and delivery work

1. A buyer clicks **Buy** on alphacentauric.com/shop (or inside the e-book reader).
2. The button is a plain link to the Gumroad product page. (Gumroad's overlay
   script isn't used because the site's security policy only allows our own
   scripts and frames; a link needs no change to it.)
3. Gumroad charges the card, adds tax/VAT, and emails the download link.
   **Our site never stores files or card details.**
4. Gumroad sends a "Ping" to `/api/gumroad/ping`. The route checks a secret
   token, confirms the sale with Gumroad's API, and stores it in Supabase
   table `shop_sales` for the Operations agent's revenue report.

## Your one-time setup (about 1 hour)

1. **Create the Gumroad account** at gumroad.com, then Settings → Payments:
   add your Indian bank account and complete identity verification.
2. **Create 10 products** (Products → New product → Digital product). Copy is below.
   Upload the file, set the price in USD, publish.
3. **Paste each product URL** (e.g. `https://alphacentauric.gumroad.com/l/xyz`)
   into `gumroadUrl` in `src/data/products.ts` (or send them to Claude).
   Products with an empty URL show "Coming soon".
4. **Sale recording:**
   - Settings → Advanced → **Ping endpoint**:
     `https://alphacentauric.com/api/gumroad/ping?token=<GUMROAD_PING_TOKEN>`
   - Settings → Advanced → Applications → create an application → **Generate
     access token**. This is `GUMROAD_ACCESS_TOKEN`.
   - In Vercel (project final-protfolio-me) add env vars:
     `GUMROAD_PING_TOKEN` (32+ random characters: `openssl rand -hex 24`),
     `GUMROAD_ACCESS_TOKEN`, `SUPABASE_SECRET_KEY` (Supabase → Project
     Settings → API Keys → secret key).
   - Apply `supabase/migrations/20261206190000_create_shop_sales.sql`.
5. **Test:** buy your own product with a 100% discount code. Gumroad marks
   seller self-purchases as `test`; the row appears in `shop_sales` with
   `is_test = true`.

## Product copy

| # | Product | Price | File to upload |
|---|---|---|---|
| 1–6 | Each e-book (titles in `src/data/ebooks.ts`) | $2 | The e-book PDF (rewritten manual edition) |
| 7 | All 6 AI Guides Bundle | $9 (my suggestion, change freely) | ZIP of the 6 PDFs |
| 8 | Freelance. Tracker — Source Code Template | $79 | `freelance-tracker-template-<sha>.zip` from Studio-House `scripts/package_template.py` |
| 9 | International Client Paperwork Pack (USD) | $39 | `International-Client-Paperwork-Pack-USD.zip` from Studio-House `paperwork-usd/build.py` |
| 10 | MediCore — Hospital ERP UI Template | $69 | `MediCore-Hospital-ERP-v1.0.0.zip` (`git archive` of the private Healthcare-ERP repo, without `docs/screenshots/qa`). Gumroad URL slug: `medicore-hospital-erp` |

Descriptions: reuse the `summary` and `includes` lines from `src/data/products.ts`.
For the tracker, paste the "Known limits" section of its setup guide into the
description so buyers know what they get (single owner, Firebase Blaze needed
for email automation).

For MediCore, paste the listing copy in `docs/gumroad-medicore.md`. Its product
page on this site (spec strip, video, screenshots, sections) is driven by the
`details` field of the product in `src/data/products.ts`; media lives in
`public/videos/shop/` and `public/images/shop/medicore/` (the site's security
policy only allows media from our own domain).

Refund policy suggestion: 14 days for e-books and the paperwork pack;
template refunds only if it can't be set up following the guide.

## What this does not do (yet)

- Licence keys are not checked by our site (not needed for PDFs or source code).
- Gumroad pings are not signed by default; the secret token plus the API
  confirmation are the protection.
- Prices on the site are copied by hand from Gumroad; keep them in sync.
