-- Agent system v2: richer scraped prospect data, prospect scoring, task hand-off
-- fields and approval execution tracking. Additive only: no table is dropped, no
-- column renamed, no existing row changed. Safe to run twice.

-- 1. Prospects: the research Momo collects from a company's public website.
alter table public.prospects
  add column if not exists category            text check (char_length(category) <= 100),
  add column if not exists city                text check (char_length(city) <= 100),
  add column if not exists region              text check (char_length(region) <= 100),
  add column if not exists phone               text check (char_length(phone) <= 50),
  add column if not exists socials             jsonb not null default '{}'::jsonb,
  add column if not exists problems            jsonb not null default '[]'::jsonb,
  add column if not exists potential_services  text[] not null default '{}',
  add column if not exists research_summary    text check (char_length(research_summary) <= 2000),
  add column if not exists last_researched_at  timestamptz;

-- 2. Every public page Momo read for a prospect: the evidence behind the score.
create table if not exists public.prospect_pages (
  id              uuid primary key default gen_random_uuid(),
  prospect_id     uuid not null references public.prospects (id) on delete cascade,
  url             text not null check (char_length(url) between 8 and 500),
  fetched_at      timestamptz not null default now(),
  http_status     int,
  title           text check (char_length(title) <= 300),
  text_excerpt    text check (char_length(text_excerpt) <= 8000),
  content_hash    text check (char_length(content_hash) <= 64),
  robots_allowed  boolean not null default true,
  fetched_with    text not null default 'fetch' check (fetched_with in ('fetch', 'ollama', 'playwright')),
  unique (prospect_id, url)
);
create index if not exists prospect_pages_prospect_idx on public.prospect_pages (prospect_id, fetched_at desc);
alter table public.prospect_pages enable row level security;

-- 3. lead_scores also scores prospects (one row per enquiry OR per prospect).
--    The table is empty today; enquiry_id stays unique so existing upserts work.
alter table public.lead_scores add column if not exists id uuid not null default gen_random_uuid();
alter table public.lead_scores add column if not exists prospect_id uuid references public.prospects (id) on delete cascade;
alter table public.lead_scores add column if not exists breakdown jsonb not null default '{}'::jsonb;
do $$
begin
  if exists (select 1 from pg_constraint where conname = 'lead_scores_pkey'
             and pg_get_constraintdef(oid) like '%enquiry_id%') then
    alter table public.lead_scores drop constraint lead_scores_pkey;
    alter table public.lead_scores add primary key (id);
    alter table public.lead_scores alter column enquiry_id drop not null;
    alter table public.lead_scores add constraint lead_scores_enquiry_key unique (enquiry_id);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'lead_scores_prospect_key') then
    alter table public.lead_scores add constraint lead_scores_prospect_key unique (prospect_id);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'lead_scores_one_subject') then
    alter table public.lead_scores add constraint lead_scores_one_subject check (num_nonnulls(enquiry_id, prospect_id) = 1);
  end if;
end $$;

-- 4. Task hand-offs. from_agent = created by, to_agent = assigned to.
alter table public.agent_tasks
  add column if not exists priority       text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  add column if not exists approval_id    uuid references public.approvals (id) on delete set null,
  add column if not exists related_table  text check (char_length(related_table) <= 60),
  add column if not exists related_id     text check (char_length(related_id) <= 100),
  add column if not exists due_at         timestamptz;
alter table public.agent_tasks drop constraint if exists agent_tasks_status_check;
alter table public.agent_tasks add constraint agent_tasks_status_check
  check (status in ('queued', 'running', 'awaiting_approval', 'done', 'failed', 'cancelled'));

-- 5. Approvals: more action kinds, execution tracking, structured details.
alter table public.approvals
  add column if not exists payload      jsonb not null default '{}'::jsonb,
  add column if not exists executed_at  timestamptz,
  add column if not exists execution    jsonb;
alter table public.approvals drop constraint if exists approvals_kind_check;
alter table public.approvals add constraint approvals_kind_check check (kind in (
  'outreach_email', 'enquiry_reply', 'follow_up', 'invoice_reminder', 'client_update',
  'quotation', 'meeting', 'onboarding', 'social_post', 'scope_change', 'other'));
alter table public.approvals drop constraint if exists approvals_status_check;
alter table public.approvals add constraint approvals_status_check check (status in (
  'pending', 'approved', 'changes_requested', 'rejected', 'sent', 'failed', 'expired'));

-- 6. Toto's monthly business report (applied separately as agent_reports_monthly).
alter table public.agent_reports drop constraint if exists agent_reports_period_check;
alter table public.agent_reports add constraint agent_reports_period_check check (period in ('daily', 'weekly', 'monthly'));

-- 7. Sales stages after first contact, so conversions can be tracked (applied as prospects_won_status).
alter table public.prospects drop constraint if exists prospects_status_check;
alter table public.prospects add constraint prospects_status_check check (status in (
  'new', 'drafted', 'contacted', 'replied', 'meeting', 'won', 'lost', 'not-a-fit', 'opted-out'));
