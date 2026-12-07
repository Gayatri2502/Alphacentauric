"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { HQ_COOKIE, checkPassword, isHqSignedIn, newSessionValue, sessionCookieOptions } from "@/lib/hq-auth";
import { PLAYBOOK_LIMIT, PLAYBOOK_NOTE_MAX } from "@/config/agent-team";
import { db } from "@/lib/supabase-admin";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const attempt = String(formData.get("password") ?? "");
  if (!checkPassword(attempt)) {
    // Slow down guessing a little.
    await new Promise((r) => setTimeout(r, 800));
    return { error: "Wrong password, or HQ_PASSWORD is not set on the server." };
  }
  const value = newSessionValue();
  if (!value) return { error: "HQ_PASSWORD is not set (12+ characters)." };
  (await cookies()).set(HQ_COOKIE, value, sessionCookieOptions);
  return {};
}

export async function logout(): Promise<void> {
  (await cookies()).delete({ name: HQ_COOKIE, path: "/hq" });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ApprovalRow = { id: string; agent: string; kind: string; title: string; to_email: string | null; ref_table: string | null; ref_id: string | null; status: string };

async function loadApproval(formData: FormData): Promise<ApprovalRow> {
  if (!(await isHqSignedIn())) throw new Error("Not signed in");
  const id = String(formData.get("id") ?? "");
  if (!UUID.test(id)) throw new Error("Bad id");
  const rows = await db<ApprovalRow[]>("approvals", { query: { select: "id,agent,kind,title,to_email,ref_table,ref_id,status", id: `eq.${id}` } });
  if (!rows[0]) throw new Error("Draft not found");
  return rows[0];
}

async function setApproval(id: string, status: string, note?: string) {
  await db("approvals", {
    method: "PATCH",
    query: { id: `eq.${id}` },
    body: { status, decided_at: new Date().toISOString(), decided_note: note ?? null },
  });
}

async function setProspect(row: ApprovalRow, status: string) {
  if (row.ref_table === "prospects" && row.ref_id && UUID.test(row.ref_id)) {
    await db("prospects", { method: "PATCH", query: { id: `eq.${row.ref_id}` }, body: { status } });
  }
}

async function logEvent(type: string, summary: string, refId: string) {
  await db("agent_events", {
    method: "POST",
    body: [{ agent: "human", type, summary: summary.slice(0, 500), ref_table: "approvals", ref_id: refId }],
  });
}

/** You sent it yourself from your mail app; record that. */
export async function markSent(formData: FormData): Promise<void> {
  const row = await loadApproval(formData);
  if (row.status !== "pending" && row.status !== "approved") return;
  await setApproval(row.id, "sent");
  await setProspect(row, "contacted");
  await logEvent("approval_sent", `You sent: ${row.title}`, row.id);
  revalidatePath("/hq");
}

export async function reject(formData: FormData): Promise<void> {
  const row = await loadApproval(formData);
  if (row.status !== "pending") return;
  const note = String(formData.get("note") ?? "").slice(0, 1000) || undefined;
  await setApproval(row.id, "rejected", note);
  await setProspect(row, "not-a-fit");
  await logEvent("approval_rejected", `You rejected: ${row.title}`, row.id);
  revalidatePath("/hq");
}

/** The recipient asked not to be contacted: suppress the address forever. */
export async function optOut(formData: FormData): Promise<void> {
  const row = await loadApproval(formData);
  const email = (row.to_email ?? "").trim().toLowerCase();
  if (email) {
    await db("suppression_list", {
      method: "POST",
      body: [{ value: email, reason: `Opt-out recorded in HQ for: ${row.title}`.slice(0, 300) }],
      prefer: "resolution=ignore-duplicates",
    });
  }
  if (row.status === "pending") await setApproval(row.id, "rejected", "Opted out");
  await setProspect(row, "opted-out");
  await logEvent("opt_out", `Opt-out recorded for ${email || row.title}`, row.id);
  revalidatePath("/hq");
}

// ---------- Teaching the agents ----------
// Notes are stored in agent_memory (key "playbook") and put in front of the agent's
// AI requests on its next job. Hard rules live in code, so a note can't override them.

const TEACHABLE = new Set(["growth", "ops"]);

async function loadPlaybook(agent: string): Promise<string[]> {
  const rows = await db<{ value: unknown }[]>("agent_memory", {
    query: { select: "value", agent: `eq.${agent}`, key: "eq.playbook", limit: 1 },
  });
  const value = rows[0]?.value;
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

async function savePlaybook(agent: string, notes: string[]) {
  await db("agent_memory", {
    method: "POST",
    query: { on_conflict: "agent,key" },
    body: [{ agent, key: "playbook", value: notes, updated_at: new Date().toISOString() }],
    prefer: "resolution=merge-duplicates",
  });
}

export async function teachAgent(formData: FormData): Promise<void> {
  if (!(await isHqSignedIn())) throw new Error("Not signed in");
  const agent = String(formData.get("agent") ?? "");
  if (!TEACHABLE.has(agent)) throw new Error("Unknown agent");
  const note = String(formData.get("note") ?? "").replace(/\s+/g, " ").trim().slice(0, PLAYBOOK_NOTE_MAX);
  if (note.length < 3) return;
  const notes = await loadPlaybook(agent);
  if (notes.includes(note)) return;
  await savePlaybook(agent, [...notes, note].slice(-PLAYBOOK_LIMIT));
  await db("agent_events", {
    method: "POST",
    body: [{ agent: "human", type: "playbook_note", summary: `You taught ${agent === "growth" ? "Momo" : "Toto"}: ${note}`.slice(0, 500) }],
  });
  revalidatePath("/hq");
}

export async function forgetNote(formData: FormData): Promise<void> {
  if (!(await isHqSignedIn())) throw new Error("Not signed in");
  const agent = String(formData.get("agent") ?? "");
  if (!TEACHABLE.has(agent)) throw new Error("Unknown agent");
  const index = Number(formData.get("index"));
  const notes = await loadPlaybook(agent);
  if (!Number.isInteger(index) || index < 0 || index >= notes.length) return;
  await savePlaybook(agent, notes.filter((_, i) => i !== index));
  revalidatePath("/hq");
}
