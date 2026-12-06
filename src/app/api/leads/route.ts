import { clientIp, json, rateLimited, readJsonBody, sourcePage } from "@/lib/form-guard";
import { scoreLead, validateLead, type Lead } from "@/lib/lead";

/**
 * POST /api/leads — the shop's "custom build" lead form.
 *
 * Saves into the same Supabase `enquiries` table as /contact, so shop leads
 * reach the tracker's client journey too. Extra columns (phone, job title,
 * industry, how they heard, lead score) come from migration
 * 20261207120000_shop_leads_and_offers.sql. Until that migration is applied,
 * the route falls back to the original columns and writes the extras into
 * the message, so no lead is lost.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_FILL_MS = 3_000;

function extrasAsText(lead: Lead, score: number) {
  return [
    "",
    "---",
    `Lead score: ${score}`,
    lead.job_title && `Job title: ${lead.job_title}`,
    lead.phone && `Phone: ${lead.phone}`,
    `Industry: ${lead.industry}`,
    lead.heard_from && `Heard about us: ${lead.heard_from}`,
  ]
    .filter(Boolean)
    .join("\n");
}

async function insert(url: string, key: string, row: Record<string, unknown>) {
  return fetch(`${url.replace(/\/$/, "")}/rest/v1/enquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}`, Prefer: "return=minimal" },
    body: JSON.stringify(row),
    signal: AbortSignal.timeout(8_000),
    cache: "no-store",
  });
}

export async function POST(request: Request) {
  const body = await readJsonBody(request, 16_000);
  if (body instanceof Response) return body;

  // Honeypot and too-fast submissions: pretend success so bots move on.
  if (typeof body.website === "string" && body.website.trim() !== "") return json(201, { ok: true });
  const startedAt = typeof body.startedAt === "number" ? body.startedAt : 0;
  if (!startedAt || Date.now() - startedAt < MIN_FILL_MS) return json(201, { ok: true });

  if (rateLimited(`lead:${clientIp(request)}`, 5, 10 * 60_000)) {
    return json(429, { error: "Too many submissions from this connection. Please try again later." });
  }

  const result = validateLead(body);
  if (!result.ok) return json(422, { error: "Please check the highlighted fields.", fields: result.errors });

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("[leads] SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set");
    return json(503, { error: "The form is temporarily unavailable. Please email us instead." });
  }

  const { lead } = result;
  const score = scoreLead(lead);
  const base = {
    name: lead.name,
    email: lead.email,
    company: lead.company,
    country: lead.country,
    service: lead.service,
    budget: lead.budget,
    timeline: lead.timeline,
    message: lead.message,
    source_page: sourcePage(request),
    user_agent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
  };

  try {
    let response = await insert(url, key, {
      ...base,
      phone: lead.phone,
      job_title: lead.job_title,
      industry: lead.industry,
      heard_from: lead.heard_from,
      lead_score: score,
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      // PGRST204 = column not found (migration not applied yet); 42501 = no insert grant on a new column.
      if (/PGRST204|42501|column/i.test(detail)) {
        response = await insert(url, key, { ...base, message: (base.message + extrasAsText(lead, score)).slice(0, 4000) });
      } else {
        console.error(`[leads] insert failed: ${response.status} ${detail.slice(0, 300)}`);
        return json(502, { error: "We couldn't save your request. Please try again or email us." });
      }
    }
    if (!response.ok) {
      console.error(`[leads] fallback insert failed: ${response.status}`);
      return json(502, { error: "We couldn't save your request. Please try again or email us." });
    }
  } catch (error) {
    console.error("[leads] insert request failed:", error instanceof Error ? error.message : error);
    return json(502, { error: "We couldn't save your request. Please try again or email us." });
  }

  return json(201, { ok: true });
}
