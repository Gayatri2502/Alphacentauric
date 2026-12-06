import { NextResponse } from "next/server";

/**
 * Shared spam and size guards for public form endpoints.
 * Rate limiting here is per server instance (best effort on serverless).
 */

const hits = new Map<string, number[]>();

export function json(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

export function rateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5_000) hits.clear();
  return recent.length > max;
}

/** Parses a small JSON object body, or returns an error response. */
export async function readJsonBody(request: Request, maxBytes: number): Promise<Record<string, unknown> | Response> {
  if (!(request.headers.get("content-type") ?? "").includes("application/json")) return json(415, { error: "Unsupported content type." });
  const raw = await request.text();
  if (raw.length > maxBytes) return json(413, { error: "Your message is too long." });
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    return parsed as Record<string, unknown>;
  } catch {
    return json(400, { error: "Invalid request." });
  }
}

export function sourcePage(request: Request): string | null {
  try {
    const referer = request.headers.get("referer");
    return referer ? new URL(referer).pathname.slice(0, 200) : null;
  } catch {
    return null;
  }
}
