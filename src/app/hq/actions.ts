"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { HQ_COOKIE, checkPassword, isHqSignedIn, newSessionValue, sessionCookieOptions } from "@/lib/hq-auth";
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
