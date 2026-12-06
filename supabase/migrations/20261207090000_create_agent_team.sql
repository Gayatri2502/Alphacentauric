-- Alphacentauric agent team: Mimi (CMO), Growth, Operations.
-- The agents run on the owner's Mac (agents/ in the Studio-House repo) and the
-- /hq page runs on Vercel. Both use the server-only secret key, so every table
-- has RLS on and no policies: the anon/publishable key can read or write nothing.
--
-- Rule enforced by design: agents never send anything to clients or post publicly.
-- They create rows in `approvals`; a human approves in /hq and sends it.

-- 1. Task queue. Agents ask each other for work by inserting a task.
create table if not exists public.agent_tasks (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  run_after     timestamptz not null default now(),
  from_agent    text not null check (from_agent in ('mimi', 'growth', 'ops', 'human', 'system')),
  to_agent      text not null check (to_agent in ('mimi', 'growth', 'ops')),
  kind          text not null check (char_length(kind) between 1 and 60),
  payload       jsonb not null default '{}'::jsonb,
  status        text not null default 'queued'
                  check (status in ('queued', 'running', 'done', 'failed', 'cancelled')),
  attempts      int not null default 0 check (attempts between 0 and 10),
  locked_at     timestamptz,
  finished_at   timestamptz,
  result        jsonb,
  error         text check (char_length(error) <= 2000),
  -- Same dedupe_key twice is refused, so a re-run schedule can't queue duplicates.
  dedupe_key    text check (char_length(dedupe_key) <= 200)
);
create unique index if not exists agent_tasks_dedupe_idx on public.agent_tasks (dedupe_key) where dedupe_key is not null;
create index if not exists agent_tasks_queue_idx on public.agent_tasks (to_agent, status, run_after);

-- 2. Event log: what each agent did, for the HQ timeline and the weekly report.
create table if not exists public.agent_events (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  agent       text not null check (agent in ('mimi', 'growth', 'ops', 'human', 'system')),
  type        text not null check (char_length(type) between 1 and 60),
  summary     text not null check (char_length(summary) between 1 and 500),
  ref_table   text check (char_length(ref_table) <= 60),
  ref_id      text check (char_length(ref_id) <= 100),
  data        jsonb not null default '{}'::jsonb
);
create index if not exists agent_events_created_idx on public.agent_events (created_at desc);

-- 3. One row per scheduled job run (health + cost visibility).
create table if not exists public.agent_runs (
  id           bigint generated always as identity primary key,
  started_at   timestamptz not null default now(),
  finished_at  timestamptz,
  agent        text not null check (agent in ('mimi', 'growth', 'ops')),
  job          text not null check (char_length(job) between 1 and 60),
  ok           boolean,
  llm_calls    int not null default 0,
  llm_model    text,
  error        text check (char_length(error) <= 2000),
  stats        jsonb not null default '{}'::jsonb
);
create index if not exists agent_runs_started_idx on public.agent_runs (started_at desc);

-- 4. Human approval queue. Nothing in here is ever sent by an agent.
create table if not exists public.approvals (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  agent         text not null check (agent in ('mimi', 'growth', 'ops')),
  kind          text not null check (kind in (
                  'outreach_email', 'enquiry_reply', 'invoice_reminder', 'client_update', 'social_post', 'other')),
  title         text not null check (char_length(title) between 1 and 200),
  to_name       text check (char_length(to_name) <= 150),
  to_email      text check (char_length(to_email) <= 254),
  subject       text check (char_length(subject) <= 200),
  body          text not null check (char_length(body) between 1 and 10000),
  reason        text check (char_length(reason) <= 1000),
  ref_table     text check (char_length(ref_table) <= 60),
  ref_id        text check (char_length(ref_id) <= 100),
  status        text not null default 'pending'
                  check (status in ('pending', 'approved', 'rejected', 'sent', 'expired')),
  decided_at    timestamptz,
  decided_note  text check (char_length(decided_note) <= 1000),
  dedupe_key    text check (char_length(dedupe_key) <= 200)
);
create unique index if not exists approvals_dedupe_idx on public.approvals (dedupe_key) where dedupe_key is not null;
create index if not exists approvals_status_idx on public.approvals (status, created_at desc);

-- 5. Long-term notes per agent (e.g. "ICP: US dental clinics respond best").
create table if not exists public.agent_memory (
  agent       text not null check (agent in ('mimi', 'growth', 'ops')),
  key         text not null check (char_length(key) between 1 and 100),
  value       jsonb not null,
  updated_at  timestamptz not null default now(),
  primary key (agent, key)
);

-- 6. Weekly / daily reports from Operations.
create table if not exists public.agent_reports (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  agent        text not null check (agent in ('mimi', 'growth', 'ops')),
  period       text not null check (period in ('daily', 'weekly')),
  period_start date not null,
  title        text not null check (char_length(title) between 1 and 200),
  body_md      text not null check (char_length(body_md) between 1 and 30000),
  metrics      jsonb not null default '{}'::jsonb,
  unique (agent, period, period_start)
);

-- 7. Companies found by the Growth agent from public web search results.
--    Only business contact details published on the company's own site.
create table if not exists public.prospects (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  company         text not null check (char_length(company) between 1 and 150),
  website         text not null check (char_length(website) between 8 and 300),
  domain          text not null check (char_length(domain) between 3 and 253),
  country         text check (char_length(country) <= 80),
  industry        text check (char_length(industry) <= 100),
  contact_email   text check (char_length(contact_email) <= 254),
  contact_source  text check (char_length(contact_source) <= 300),
  fit_score       int check (fit_score between 0 and 100),
  fit_reason      text check (char_length(fit_reason) <= 1000),
  found_by_query  text check (char_length(found_by_query) <= 300),
  status          text not null default 'new' check (status in (
                    'new', 'drafted', 'contacted', 'replied', 'not-a-fit', 'opted-out')),
  unique (domain)
);
create index if not exists prospects_status_idx on public.prospects (status, created_at desc);

-- 8. Opt-outs. Checked before any draft is created. Never deleted.
create table if not exists public.suppression_list (
  value       text primary key check (char_length(value) between 3 and 254), -- lower-case email or domain
  created_at  timestamptz not null default now(),
  reason      text check (char_length(reason) <= 300)
);

-- 9. Growth agent's view of each website enquiry. Kept separate so the
--    enquiries table (and the tracker sync that reads it) is untouched.
create table if not exists public.lead_scores (
  enquiry_id   uuid primary key references public.enquiries (id) on delete cascade,
  scored_at    timestamptz not null default now(),
  fit_score    int not null check (fit_score between 0 and 100),
  priority     text not null check (priority in ('hot', 'warm', 'cold', 'spam')),
  summary      text not null check (char_length(summary) between 1 and 1000),
  next_step    text check (char_length(next_step) <= 500)
);

alter table public.agent_tasks      enable row level security;
alter table public.agent_events     enable row level security;
alter table public.agent_runs       enable row level security;
alter table public.approvals        enable row level security;
alter table public.agent_memory     enable row level security;
alter table public.agent_reports    enable row level security;
alter table public.prospects        enable row level security;
alter table public.suppression_list enable row level security;
alter table public.lead_scores      enable row level security;
-- No policies on purpose: only the secret key (agents, /hq server code) can access these.

-- Claim the next queued task for an agent, safely when two workers run at once.
create or replace function public.claim_agent_task(p_agent text)
returns setof public.agent_tasks
language sql
security invoker
set search_path = public
as $$
  update public.agent_tasks t
     set status = 'running', locked_at = now(), attempts = t.attempts + 1
   where t.id = (
     select id from public.agent_tasks
      where to_agent = p_agent
        and (status = 'queued' or (status = 'running' and locked_at < now() - interval '15 minutes'))
        and run_after <= now()
        and attempts < 5
      order by run_after
      limit 1
      for update skip locked)
  returning t.*;
$$;
revoke all on function public.claim_agent_task(text) from public, anon, authenticated;
