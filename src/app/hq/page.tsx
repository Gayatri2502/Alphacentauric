import type { Metadata } from "next";
import Image from "next/image";

import { AGENTS, AGENT_ORDER, PLAYBOOK_LIMIT, PLAYBOOK_NOTE_MAX, agentLabel, type AgentId } from "@/config/agent-team";

import { hqConfigured, isHqSignedIn } from "@/lib/hq-auth";
import { db, supabaseConfigured } from "@/lib/supabase-admin";

import { forgetNote, logout, markSent, optOut, reject, teachAgent } from "./actions";
import { LoginForm } from "./LoginForm";

// Always render per request: it reads the sign-in cookie and live data.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "HQ",
  robots: { index: false, follow: false },
};

type Approval = {
  id: string;
  created_at: string;
  agent: string;
  kind: string;
  title: string;
  to_name: string | null;
  to_email: string | null;
  subject: string | null;
  body: string;
  reason: string | null;
  status: string;
  decided_at: string | null;
};
type AgentEvent = { id: number; created_at: string; agent: string; type: string; summary: string };
type Report = { id: string; created_at: string; title: string; body_md: string };
type Run = { agent: string; job: string; ok: boolean | null; started_at: string; error: string | null };
type LeadScore = { enquiry_id: string; fit_score: number; priority: string; summary: string; next_step: string | null; scored_at: string };

type Memory = { agent: string; value: unknown };

function Avatar({ agent, size = 28 }: { agent: string; size?: number }) {
  const a = AGENTS[agent as AgentId];
  if (!a) return null;
  return (
    <Image
      src={a.avatar}
      alt={a.name}
      width={size}
      height={size}
      className="inline-block shrink-0 rounded-full border border-white/15 bg-white/5 object-cover object-top"
      style={{ width: size, height: size }}
    />
  );
}

function when(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function mailto(a: Approval) {
  const params = new URLSearchParams({ subject: a.subject ?? "", body: a.body });
  // URLSearchParams encodes spaces as "+", which mail apps show literally; mailto wants %20.
  return `mailto:${encodeURIComponent(a.to_email ?? "").replace("%40", "@")}?${params.toString().replace(/\+/g, "%20")}`;
}

const card = "rounded-2xl border border-white/10 bg-white/[0.03] p-5";
const btn = "rounded-full px-3 py-1.5 text-xs font-semibold";

export default async function HqPage() {
  if (!hqConfigured() || !supabaseConfigured()) {
    return (
      <Shell>
        <p className="text-zinc-300">
          HQ is not set up yet. Add <code>HQ_PASSWORD</code> (12+ characters), <code>SUPABASE_URL</code> and{" "}
          <code>SUPABASE_SECRET_KEY</code> in Vercel, then redeploy.
        </p>
      </Shell>
    );
  }
  if (!(await isHqSignedIn())) {
    return (
      <Shell>
        <p className="text-zinc-300">Owner sign-in for the agent dashboard.</p>
        <LoginForm />
      </Shell>
    );
  }

  const since = new Date(Date.now() - 14 * 86400_000).toISOString();
  const [pending, recent, events, reports, runs, leads, playbooks] = await Promise.all([
    db<Approval[]>("approvals", { query: { select: "*", status: "eq.pending", order: "created_at.asc", limit: 50 } }),
    db<Approval[]>("approvals", { query: { select: "*", status: "in.(sent,rejected)", decided_at: `gte.${since}`, order: "decided_at.desc", limit: 20 } }),
    db<AgentEvent[]>("agent_events", { query: { select: "id,created_at,agent,type,summary", order: "created_at.desc", limit: 40 } }),
    db<Report[]>("agent_reports", { query: { select: "id,created_at,title,body_md", order: "period_start.desc", limit: 1 } }),
    db<Run[]>("agent_runs", { query: { select: "agent,job,ok,started_at,error", order: "started_at.desc", limit: 60 } }),
    db<LeadScore[]>("lead_scores", { query: { select: "*", priority: "in.(hot,warm)", scored_at: `gte.${since}`, order: "fit_score.desc", limit: 10 } }),
    db<Memory[]>("agent_memory", { query: { select: "agent,value", key: "eq.playbook" } }),
  ]);
  const notesFor = (agent: string): string[] => {
    const v = playbooks.find((p) => p.agent === agent)?.value;
    return Array.isArray(v) ? v.filter((n): n is string => typeof n === "string") : [];
  };
  const lastActive = new Map<string, string>();
  for (const r of runs) if (!lastActive.has(r.agent)) lastActive.set(r.agent, r.started_at);

  const lastRun = new Map<string, Run>();
  for (const r of runs) if (!lastRun.has(`${r.agent}.${r.job}`)) lastRun.set(`${r.agent}.${r.job}`, r);

  return (
    <Shell signedIn>
      <section aria-labelledby="team" className="mt-8">
        <h2 id="team" className="sr-only">Your agent team</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {AGENT_ORDER.map((id) => {
            const a = AGENTS[id];
            const notes = notesFor(id);
            const last = lastActive.get(id);
            return (
              <article key={id} className={card}>
                <div className="flex items-center gap-3">
                  <Image src={a.avatar} alt={a.name} width={64} height={64} className="h-16 w-16 object-contain" />
                  <div>
                    <h3 className="text-lg font-semibold">{a.name}</h3>
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">{a.title}</p>
                    <p className="mt-1 text-xs text-zinc-500">{last ? `Last job ${when(last)}` : "No jobs yet"}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-zinc-300">{a.mission}</p>
                {a.teachable ? (
                  <details className="mt-3 text-sm">
                    <summary className="cursor-pointer text-zinc-300">
                      Teach {a.name} ({notes.length}/{PLAYBOOK_LIMIT} notes)
                    </summary>
                    <ul className="mt-2 space-y-1">
                      {notes.map((n, i) => (
                        <li key={n} className="flex items-start justify-between gap-2 text-zinc-300">
                          <span>• {n}</span>
                          <form action={forgetNote}>
                            <input type="hidden" name="agent" value={id} />
                            <input type="hidden" name="index" value={i} />
                            <button className="text-xs text-zinc-500 hover:text-zinc-300" aria-label={`Remove note: ${n}`}>
                              Remove
                            </button>
                          </form>
                        </li>
                      ))}
                    </ul>
                    <form action={teachAgent} className="mt-2 flex gap-2">
                      <input type="hidden" name="agent" value={id} />
                      <input
                        name="note"
                        required
                        minLength={3}
                        maxLength={PLAYBOOK_NOTE_MAX}
                        aria-label={`Note for ${a.name}`}
                        placeholder={id === "growth" ? "e.g. Skip clinics with one location" : "e.g. List invoices 7+ days overdue first"}
                        className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/30 px-3 py-1.5 text-sm"
                      />
                      <button className={`${btn} bg-primary text-primary-foreground`}>Teach</button>
                    </form>
                    <p className="mt-2 text-xs text-zinc-500">
                      Read before {a.name}&apos;s next job. Safety rules (no sending, opt-outs, limits) are in code and can&apos;t be changed by a note.
                    </p>
                  </details>
                ) : (
                  <p className="mt-3 text-xs text-zinc-500">Mimi&apos;s voice and rules are set in her n8n config on your Mac.</p>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="approvals" className="mt-10">
        <h2 id="approvals" className="text-xl font-semibold">
          Waiting for you ({pending.length})
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          Agents never send these. Open one in your email app, edit if needed, send it yourself, then press “Mark as sent”.
        </p>
        <div className="mt-4 grid gap-4">
          {pending.length === 0 && <p className={`${card} text-sm text-zinc-400`}>Nothing waiting. 🎉</p>}
          {pending.map((a) => (
            <article key={a.id} className={card}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-semibold">{a.title}</h3>
                <span className="flex items-center gap-2 text-xs text-zinc-500">
                  <Avatar agent={a.agent} size={22} />
                  {agentLabel(a.agent)} · {when(a.created_at)}
                </span>
              </div>
              {a.to_email && (
                <p className="mt-1 text-sm text-zinc-300">
                  To: {a.to_name ? `${a.to_name} <${a.to_email}>` : a.to_email}
                </p>
              )}
              {a.subject && <p className="mt-1 text-sm text-zinc-300">Subject: {a.subject}</p>}
              <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap rounded-lg bg-black/40 p-3 font-sans text-sm text-zinc-200">
                {a.body}
              </pre>
              {a.reason && <p className="mt-2 text-xs text-zinc-500">Why: {a.reason}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                {a.to_email && (
                  <a href={mailto(a)} className={`${btn} bg-primary text-primary-foreground`}>
                    Open in email app
                  </a>
                )}
                <form action={markSent}>
                  <input type="hidden" name="id" value={a.id} />
                  <button className={`${btn} border border-white/20`}>Mark as sent</button>
                </form>
                <form action={reject}>
                  <input type="hidden" name="id" value={a.id} />
                  <button className={`${btn} border border-white/20 text-zinc-300`}>Reject</button>
                </form>
              </div>
            </article>
          ))}
        </div>
      </section>

      {leads.length > 0 && (
        <section aria-labelledby="leads" className="mt-10">
          <h2 id="leads" className="text-xl font-semibold">
            Best website enquiries (14 days)
          </h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {leads.map((l) => (
              <li key={l.enquiry_id} className={card}>
                <span className={l.priority === "hot" ? "font-semibold text-orange-300" : "text-amber-200"}>
                  {l.priority.toUpperCase()} {l.fit_score}/100
                </span>{" "}
                {l.summary}
                {l.next_step && <span className="block text-zinc-400">Next: {l.next_step}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="report" className="mt-10">
        <h2 id="report" className="text-xl font-semibold">
          Latest report
        </h2>
        {reports[0] ? (
          <pre className={`${card} mt-3 whitespace-pre-wrap font-sans text-sm text-zinc-200`}>{reports[0].body_md}</pre>
        ) : (
          <p className="mt-2 text-sm text-zinc-400">Toto&apos;s first weekly report and team scorecard arrive on Monday morning.</p>
        )}
      </section>

      <section aria-labelledby="activity" className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 id="activity" className="text-xl font-semibold">
            Team activity
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {events.map((e) => (
              <li key={e.id} className="flex gap-3 border-b border-white/5 pb-2">
                <Avatar agent={e.agent} size={28} />
                <span>
                  <span className="text-xs text-zinc-500">
                    {when(e.created_at)} · {agentLabel(e.agent)}
                  </span>
                  <span className="block text-zinc-200">{e.summary}</span>
                </span>
              </li>
            ))}
            {events.length === 0 && <li className="text-zinc-400">No activity yet. Start the agents on your Mac.</li>}
          </ul>
        </div>
        <div>
          <h2 className="text-xl font-semibold">Job health</h2>
          <ul className="mt-3 space-y-1 text-sm">
            {[...lastRun.entries()].map(([k, r]) => (
              <li key={k} className="flex justify-between gap-3 border-b border-white/5 py-1">
                <span className="flex items-center gap-2">
                  <Avatar agent={r.agent} size={20} />
                  {AGENTS[r.agent as AgentId]?.name ?? r.agent} · {r.job}
                </span>
                <span className={r.ok === false ? "text-red-400" : "text-zinc-400"} title={r.error ?? undefined}>
                  {r.ok === false ? "failed" : r.ok ? "ok" : "running"} · {when(r.started_at)}
                </span>
              </li>
            ))}
            {lastRun.size === 0 && <li className="text-zinc-400">No runs yet.</li>}
          </ul>

          <h2 className="mt-8 text-xl font-semibold">Recently decided</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {recent.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                <span>
                  {a.status === "sent" ? "✓ Sent" : "✗ Rejected"}: {a.title}
                </span>
                {a.status === "sent" && a.to_email && (
                  <form action={optOut}>
                    <input type="hidden" name="id" value={a.id} />
                    <button className={`${btn} border border-white/20 text-zinc-300`} title="They asked not to be contacted again">
                      Record opt-out
                    </button>
                  </form>
                )}
              </li>
            ))}
            {recent.length === 0 && <li className="text-zinc-400">Nothing yet.</li>}
          </ul>
        </div>
      </section>
    </Shell>
  );
}

function Shell({ children, signedIn = false }: { children: React.ReactNode; signedIn?: boolean }) {
  return (
    <div className="min-h-screen bg-background pb-24 pt-32 text-foreground">
      <div className="container-custom">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mono-label text-primary">Alphacentauric Studio · HQ</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em]">Momo, Mimi &amp; Toto</h1>
          </div>
          {signedIn && (
            <form action={logout}>
              <button className={`${btn} border border-white/20 text-zinc-300`}>Sign out</button>
            </form>
          )}
        </header>
        {children}
      </div>
    </div>
  );
}
