-- Shop features: extra lead-form fields + lead score on enquiries, and a
-- table for emails captured by the exit-intent discount popup.
-- Safe to run more than once. Run in the Supabase SQL editor of the
-- alphacentauric-leads project.

-- 1. Lead form fields (all optional, so the /contact form keeps working).
alter table public.enquiries
  add column if not exists phone       text check (phone is null or char_length(phone) <= 30),
  add column if not exists job_title   text check (job_title is null or char_length(job_title) <= 100),
  add column if not exists industry    text check (industry is null or industry in (
                                         'agency', 'saas', 'ecommerce', 'professional-services', 'healthcare',
                                         'education', 'manufacturing', 'real-estate', 'nonprofit', 'other')),
  add column if not exists heard_from  text check (heard_from is null or heard_from in (
                                         'google', 'instagram', 'linkedin', 'youtube', 'gumroad', 'referral', 'other')),
  add column if not exists lead_score  smallint check (lead_score is null or lead_score between 0 and 100);

comment on column public.enquiries.lead_score is '0-100, computed by /api/leads from src/config/store.ts leadScoring. 60+ = hot.';

create index if not exists enquiries_lead_score_idx on public.enquiries (lead_score desc nulls last);

-- The site's server inserts with the anon key, which only has column-level
-- INSERT grants (see 20261206120000_create_enquiries.sql). Allow the new columns.
grant insert (phone, job_title, industry, heard_from, lead_score) on public.enquiries to anon;

-- 2. Exit-intent popup email capture. Written by /api/offer-signups with the
-- secret key; RLS on with no policies, so public keys can't read or write it.
create table if not exists public.offer_signups (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  email              text not null check (char_length(email) between 3 and 254),
  offer              text not null check (char_length(offer) <= 40),
  variant            text check (char_length(variant) <= 40),
  coupon_code        text check (char_length(coupon_code) <= 40),
  -- true only if they ticked "send me product news"; otherwise never email them marketing.
  marketing_consent  boolean not null default false,
  source_page        text check (char_length(source_page) <= 200)
);

create index if not exists offer_signups_created_at_idx on public.offer_signups (created_at desc);
alter table public.offer_signups enable row level security;
comment on table public.offer_signups is 'Emails from the shop exit-intent popup. Personal data: delete on request.';
