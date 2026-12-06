# Shop settings ("admin panel")

All shop switches live in `src/config/store.ts`. Edit a value, commit to `main`, and Vercel redeploys in about a minute. Git history is your undo button.

| Feature | Setting | Default |
| --- | --- | --- |
| Demo products | `showDemoProducts` (entries in `src/data/demo-products.ts`) | on, labelled "Preview", not buyable |
| Offer banner | `banner` + shared `offer` (code, %, start/end dates) | off until the code exists in Gumroad (`LAUNCH20`, ends 31 Jan 2027) |
| Floating cart | `floatingCart` (position, total, mini cart, animation, mobile) | on, bottom right |
| Exit-intent popup | `exitIntent` (%, code, sensitivity, frequency, A/B variants, email capture) | off until the code exists in Gumroad (`STAY10`), desktop only |
| Limited-time popup | `timedOffer` (trigger: immediate / delay / scroll %) | follows `offer.enabled`, after 45% scroll |
| Social proof | `socialProof` | **off**; real Gumroad sales only |
| Liquid image hover | `liquidHover` (intensity, frequency, duration) | on, desktop only |
| Lead scoring | `leadScoring` (points per answer) | 60+ = hot |

## Before you turn offers on in production

1. Create each code in Gumroad (Checkout → Discounts) with the same name and percentage: `LAUNCH20` (20%), `STAY10` (10%). A code that doesn't exist in Gumroad is rejected at checkout.
2. A 10–20% code on a $2 e-book saves the buyer 20–40 cents while Gumroad's $0.50 fixed fee stays, so limit codes to templates in Gumroad if you prefer.

## Database (Supabase, alphacentauric-leads project)

Run `supabase/migrations/20261207120000_shop_leads_and_offers.sql` once in the SQL editor. It adds phone, job title, industry, "how did you hear", and lead score to `enquiries`, and creates `offer_signups` for exit-popup emails. Until it runs, the lead form still works (extras go into the message) and the exit popup still shows the code (email isn't stored).

Lead status uses the existing `status` column: new → contacted → qualified → proposal-sent → won (converted) / lost.

## Cart and Gumroad

Gumroad takes one product per checkout link from an outside site, so the mini cart opens each product's checkout in its own tab and ticks it off. To sell several items in one payment, make a bundle product in Gumroad.
