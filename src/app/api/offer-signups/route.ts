import { clientIp, json, rateLimited, readJsonBody, sourcePage } from "@/lib/form-guard";
import { db, supabaseConfigured } from "@/lib/supabase-admin";

/**
 * POST /api/offer-signups — email captured by the exit-intent popup.
 * Stored in Supabase `offer_signups` (migration 20261207120000). The popup
 * shows the discount code whatever this route returns.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SAFE = /^[A-Za-z0-9_-]{1,40}$/;

export async function POST(request: Request) {
  const body = await readJsonBody(request, 2_000);
  if (body instanceof Response) return body;
  if (rateLimited(`offer:${clientIp(request)}`, 5, 10 * 60_000)) return json(429, { error: "Too many requests." });

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const offer = typeof body.offer === "string" && SAFE.test(body.offer) ? body.offer : null;
  const variant = typeof body.variant === "string" && SAFE.test(body.variant) ? body.variant : null;
  const code = typeof body.code === "string" && SAFE.test(body.code) ? body.code : null;
  if (!EMAIL.test(email) || email.length > 254 || !offer) return json(422, { error: "Please enter a valid email." });

  if (!supabaseConfigured()) return json(503, { error: "Not stored." });
  try {
    await db("offer_signups", {
      method: "POST",
      prefer: "return=minimal",
      body: { email, offer, variant, coupon_code: code, marketing_consent: body.consent === true, source_page: sourcePage(request) },
    });
  } catch (error) {
    console.error("[offer-signups] insert failed:", error instanceof Error ? error.message : error);
    return json(502, { error: "Not stored." });
  }
  return json(201, { ok: true });
}
