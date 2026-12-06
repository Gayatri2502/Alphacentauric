import { NextResponse } from "next/server";

import { validateEnquiry } from "@/lib/enquiry";

/**
 * POST /api/enquiries — stores a contact-form lead in Supabase.
 *
 * The browser never talks to the database. This route validates the
 * request, filters obvious bots, then inserts with a server-only key.
 * The `enquiries` table has row level security on and no public
 * policies, so the public anon key cannot read or write leads.
 *
 * Required environment variables (server-side only, never NEXT_PUBLIC_):
 *   SUPABASE_URL                e.g. https://<project-ref>.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY   service role (secret) key
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16_000;
/** Humans take longer than this to fill the form; most bots do not. */
const MIN_FILL_MS = 3_000;
const RATE_LIMIT = { windowMs: 10 * 60_000, max: 5 };

// Best-effort, per-instance limiter. On serverless hosting each instance
// has its own memory, so this slows down a single abuser but is not a
// hard guarantee. Move to a shared store (e.g. Upstash, Vercel Firewall)
// if spam becomes a real problem.
const hits = new Map<string, number[]>();

function rateLimited(key: string, now: number): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < RATE_LIMIT.windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5_000) hits.clear();
  return recent.length > RATE_LIMIT.max;
}

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function json(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const now = Date.now();

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return json(415, { error: "Unsupported content type." });
  }

  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY_BYTES) {
    return json(413, { error: "Your message is too long." });
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return json(400, { error: "Invalid request." });
  }

  // Honeypot: a field hidden from people. Pretend success so bots move on.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return json(201, { ok: true });
  }
  const startedAt = typeof body.startedAt === "number" ? body.startedAt : 0;
  if (!startedAt || now - startedAt < MIN_FILL_MS) {
    return json(201, { ok: true });
  }

  if (rateLimited(clientIp(request), now)) {
    return json(429, { error: "Too many enquiries from this connection. Please try again later or email us." });
  }

  const result = validateEnquiry(body);
  if (!result.ok) {
    return json(422, { error: "Please check the highlighted fields.", fields: result.errors });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    console.error("[enquiries] SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set");
    return json(503, { error: "Our enquiry form is temporarily unavailable. Please email us instead." });
  }

  let sourcePage: string | null = null;
  try {
    const referer = request.headers.get("referer");
    if (referer) sourcePage = new URL(referer).pathname.slice(0, 200);
  } catch {
    // Malformed Referer header: not worth failing the enquiry over.
  }
  const row = {
    ...result.enquiry,
    source_page: sourcePage,
    user_agent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
  };

  try {
    const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/enquiries`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });

    if (!response.ok) {
      // Log status and the database's message, never the lead itself.
      const detail = await response.text().catch(() => "");
      console.error(`[enquiries] insert failed: ${response.status} ${detail.slice(0, 300)}`);
      return json(502, { error: "We couldn't save your enquiry. Please try again or email us." });
    }
  } catch (error) {
    console.error("[enquiries] insert request failed:", error instanceof Error ? error.message : error);
    return json(502, { error: "We couldn't save your enquiry. Please try again or email us." });
  }

  return json(201, { ok: true });
}
