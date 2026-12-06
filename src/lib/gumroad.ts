import "server-only";

/**
 * Gumroad "Ping" (sale webhook) handling.
 *
 * Facts verified against Gumroad's open-source code (github.com/antiwork/gumroad,
 * Dec 2026): app/modules/purchase/ping_notification.rb builds the payload,
 * app/sidekiq/post_to_individual_ping_endpoint_worker.rb posts it as
 * application/x-www-form-urlencoded (or JSON if chosen) and retries on 5xx.
 * Ping requests are not signed by default, so we:
 *   1. require a secret token in the Ping URL (?token=...), and
 *   2. re-fetch the sale from the Gumroad API (GET /v2/sales/:id) when an
 *      access token is configured, and trust that answer over the ping body.
 */

export interface SaleRecord {
  sale_id: string;
  event: "sale" | "refund" | "dispute" | "dispute_won" | "cancellation" | "other";
  product_id: string | null;
  product_permalink: string | null;
  product_name: string | null;
  price_cents: number | null;
  gumroad_fee_cents: number | null;
  currency: string | null;
  buyer_email: string | null;
  buyer_country: string | null;
  refunded: boolean;
  disputed: boolean;
  is_test: boolean;
  verified: boolean;
  sale_timestamp: string | null;
}

type Fields = Record<string, unknown>;

function str(value: unknown, max = 300): string | null {
  if (typeof value === "number") return String(value);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

function int(value: unknown): number | null {
  const number = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(number) ? Math.round(number) : null;
}

function bool(value: unknown): boolean {
  return value === true || value === "true" || value === "1";
}

/** Gumroad form-encodes nested keys as card[type]; flatten what we need. */
export async function readPingBody(request: Request): Promise<Fields> {
  const type = request.headers.get("content-type") ?? "";
  const raw = await request.text();
  if (raw.length > 64_000) throw new Error("Ping body too large");
  if (type.includes("application/json")) {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Ping body is not an object");
    return parsed as Fields;
  }
  return Object.fromEntries(new URLSearchParams(raw));
}

function eventFrom(fields: Fields): SaleRecord["event"] {
  const resource = str(fields.resource_name);
  if (resource === "refund") return "refund";
  if (resource === "dispute") return "dispute";
  if (resource === "dispute_won") return "dispute_won";
  if (resource === "cancellation") return "cancellation";
  if (!resource || resource === "sale") return "sale";
  return "other";
}

export function recordFromPing(fields: Fields): SaleRecord | null {
  const saleId = str(fields.sale_id, 100);
  if (!saleId) return null;
  return {
    sale_id: saleId,
    event: eventFrom(fields),
    product_id: str(fields.product_id, 100),
    product_permalink: str(fields.product_permalink) ?? str(fields.permalink),
    product_name: str(fields.product_name),
    price_cents: int(fields.price),
    gumroad_fee_cents: int(fields.gumroad_fee),
    currency: str(fields.currency, 10)?.toLowerCase() ?? null,
    buyer_email: str(fields.email, 254)?.toLowerCase() ?? null,
    buyer_country: str(fields.ip_country, 80),
    refunded: bool(fields.refunded),
    disputed: bool(fields.disputed),
    is_test: bool(fields.test),
    verified: false,
    sale_timestamp: str(fields.sale_timestamp, 40),
  };
}

/**
 * Confirm a sale with Gumroad's API. Returns null when no access token is set.
 * Throws when Gumroad says the sale doesn't exist for this account.
 * GET https://api.gumroad.com/v2/sales/:id, scope view_sales.
 */
export async function confirmSale(record: SaleRecord): Promise<SaleRecord | null> {
  const token = process.env.GUMROAD_ACCESS_TOKEN;
  if (!token) return null;
  const response = await fetch(`https://api.gumroad.com/v2/sales/${encodeURIComponent(record.sale_id)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const body = (await response.json().catch(() => null)) as { success?: boolean; sale?: Fields } | null;
  if (response.status >= 500) throw new Error(`Gumroad API ${response.status}`);
  if (!body?.success || !body.sale) throw new UnknownSaleError();
  const sale = body.sale;
  return {
    ...record,
    product_id: str(sale.product_id, 100) ?? record.product_id,
    product_name: str(sale.product_name) ?? record.product_name,
    price_cents: int(sale.price) ?? record.price_cents,
    gumroad_fee_cents: int(sale.gumroad_fee) ?? record.gumroad_fee_cents,
    currency: str(sale.currency, 10)?.toLowerCase() ?? record.currency,
    buyer_email: str(sale.email, 254)?.toLowerCase() ?? record.buyer_email,
    buyer_country: str(sale.country, 80) ?? record.buyer_country,
    refunded: sale.refunded === undefined ? record.refunded : bool(sale.refunded),
    disputed: sale.chargedback === undefined ? record.disputed : bool(sale.chargedback),
    sale_timestamp: str(sale.created_at, 40) ?? record.sale_timestamp,
    verified: true,
  };
}

export class UnknownSaleError extends Error {
  constructor() {
    super("Gumroad does not know this sale for our account");
  }
}

/** Constant-time string comparison for the ping token. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return diff === 0;
}
