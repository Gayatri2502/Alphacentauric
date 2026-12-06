import { NextResponse } from "next/server";

import { confirmSale, readPingBody, recordFromPing, safeEqual, UnknownSaleError } from "@/lib/gumroad";
import { db, isDuplicate, supabaseConfigured } from "@/lib/supabase-admin";

/**
 * POST /api/gumroad/ping?token=<GUMROAD_PING_TOKEN>
 *
 * Gumroad calls this after every sale (Settings → Advanced → Ping endpoint).
 * Gumroad itself delivers the files to the buyer; this route only records
 * the sale in Supabase (`shop_sales`) so the Operations agent can report on
 * revenue. Answering non-2xx with 5xx makes Gumroad retry (60s, 3m, 10m, 1h).
 *
 * Env (server-only): GUMROAD_PING_TOKEN (required), GUMROAD_ACCESS_TOKEN
 * (recommended, confirms each sale with Gumroad), GUMROAD_SELLER_ID (optional),
 * SUPABASE_URL, SUPABASE_SECRET_KEY.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function reply(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const expected = process.env.GUMROAD_PING_TOKEN;
  const given = new URL(request.url).searchParams.get("token") ?? "";
  if (!expected || expected.length < 24 || !safeEqual(given, expected)) {
    return reply(401, { error: "unauthorized" });
  }

  let fields: Record<string, unknown>;
  try {
    fields = await readPingBody(request);
  } catch {
    return reply(400, { error: "bad body" });
  }

  const sellerId = process.env.GUMROAD_SELLER_ID;
  if (sellerId && fields.seller_id !== sellerId) return reply(403, { error: "wrong seller" });

  const fromPing = recordFromPing(fields);
  if (!fromPing) return reply(400, { error: "missing sale_id" });

  let record = fromPing;
  try {
    record = (await confirmSale(fromPing)) ?? fromPing;
  } catch (error) {
    if (error instanceof UnknownSaleError) return reply(403, { error: "unknown sale" });
    console.error("[gumroad/ping] could not confirm sale, Gumroad will retry", error);
    return reply(502, { error: "confirm failed" });
  }

  if (!supabaseConfigured()) {
    console.error("[gumroad/ping] Supabase is not configured; sale not recorded", record.sale_id);
    return reply(503, { error: "storage unavailable" });
  }

  try {
    await db("shop_sales", { method: "POST", body: record, prefer: "return=minimal" });
  } catch (error) {
    if (!isDuplicate(error)) {
      console.error("[gumroad/ping] insert failed", error);
      return reply(500, { error: "insert failed" });
    }
  }
  return reply(200, { ok: true });
}
