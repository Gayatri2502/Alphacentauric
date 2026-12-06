import { NextResponse } from "next/server";

import { storeConfig } from "@/config/store";
import { db, supabaseConfigured } from "@/lib/supabase-admin";

/**
 * GET /api/shop/recent-sales — real, recent Gumroad sales for the social
 * proof notice. Returns product name, country and time only: never a
 * buyer's name or email. Empty when the feature is off or there are none.
 */

export const runtime = "nodejs";
export const revalidate = 300;

interface Row {
  product_name: string | null;
  buyer_country: string | null;
  sale_timestamp: string | null;
  received_at: string;
}

export async function GET() {
  const { enabled, maxItems, maxAgeDays } = storeConfig.socialProof;
  if (!enabled || !supabaseConfigured()) return NextResponse.json({ sales: [] });
  try {
    const since = new Date(Date.now() - maxAgeDays * 86_400_000).toISOString();
    const rows = await db<Row[]>("shop_sales", {
      query: {
        select: "product_name,buyer_country,sale_timestamp,received_at",
        event: "eq.sale",
        refunded: "is.false",
        is_test: "is.false",
        received_at: `gte.${since}`,
        order: "received_at.desc",
        limit: maxItems,
      },
    });
    const sales = rows
      .filter((row) => row.product_name)
      .map((row) => ({ product: row.product_name, country: row.buyer_country, at: row.sale_timestamp ?? row.received_at }));
    return NextResponse.json({ sales });
  } catch (error) {
    console.error("[recent-sales]", error instanceof Error ? error.message : error);
    return NextResponse.json({ sales: [] });
  }
}
