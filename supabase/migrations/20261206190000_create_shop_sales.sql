-- Digital product sales reported by Gumroad's Ping webhook (/api/gumroad/ping).
-- Append-only event log: a sale, a refund and a dispute for the same order are
-- separate rows. Gumroad retries pings, so duplicates are rejected by the
-- unique index and treated as success by the route.
-- Written and read only by server code with the secret key; RLS on, no policies.

create table if not exists public.shop_sales (
  id                 uuid primary key default gen_random_uuid(),
  received_at        timestamptz not null default now(),
  sale_id            text not null check (char_length(sale_id) between 1 and 100),
  event              text not null check (event in ('sale', 'refund', 'dispute', 'dispute_won', 'cancellation', 'other')),
  product_id         text,
  product_permalink  text,
  product_name       text,
  price_cents        integer,
  gumroad_fee_cents  integer,
  currency           text,
  buyer_email        text,
  buyer_country      text,
  refunded           boolean not null default false,
  disputed           boolean not null default false,
  is_test            boolean not null default false,
  -- true when the sale was confirmed with GET /v2/sales/:id
  verified           boolean not null default false,
  sale_timestamp     timestamptz
);

create unique index if not exists shop_sales_dedupe_idx
  on public.shop_sales (sale_id, event, refunded, disputed);
create index if not exists shop_sales_received_at_idx on public.shop_sales (received_at desc);

comment on table public.shop_sales is 'Gumroad sale/refund events. Insert via /api/gumroad/ping only.';
comment on column public.shop_sales.buyer_email is 'Personal data: needed for support and refunds. Delete on request.';

alter table public.shop_sales enable row level security;
-- No policies on purpose: only the secret key (server) can access this table.
