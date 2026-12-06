-- Leads submitted through the website enquiry form (/contact).
-- Written only by the server route /api/enquiries using the service role key.
-- RLS is enabled with no policies, so anon/authenticated API keys get nothing.

create table if not exists public.enquiries (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  name         text not null check (char_length(name) between 1 and 100),
  email        text not null check (char_length(email) between 3 and 254),
  company      text check (char_length(company) <= 150),
  country      text not null check (char_length(country) between 1 and 80),
  service      text not null check (service in (
                 'ai-agents', 'saas-web-app', 'crm-erp-dashboard',
                 'website', 'digital-product', 'other')),
  budget       text not null check (budget in (
                 'under-1k', '1k-3k', '3k-8k', '8k-20k', '20k-plus', 'not-sure')),
  timeline     text not null check (timeline in (
                 'asap', '1-3-months', '3-plus-months', 'exploring')),
  message      text not null check (char_length(message) between 20 and 4000),
  source_page  text check (char_length(source_page) <= 200),
  user_agent   text check (char_length(user_agent) <= 300),
  -- Sales pipeline state, owned by us, never set by the form.
  status       text not null default 'new' check (status in (
                 'new', 'contacted', 'qualified', 'proposal-sent', 'won', 'lost', 'spam')),
  notes        text
);

comment on table public.enquiries is 'Website enquiry form leads. Insert via /api/enquiries only.';

create index if not exists enquiries_created_at_idx on public.enquiries (created_at desc);
create index if not exists enquiries_status_idx on public.enquiries (status);

alter table public.enquiries enable row level security;
-- No policies on purpose: only the service role (server) can access this table.
