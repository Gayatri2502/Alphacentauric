import "server-only";

/**
 * Minimal server-only Supabase REST (PostgREST) client for the shop and the
 * agent HQ. Uses SUPABASE_SECRET_KEY, which bypasses row level security, so
 * it must never reach a browser (the "server-only" import enforces that).
 *
 * New Supabase secret keys (sb_secret_...) go on the `apikey` header only;
 * sending them as `Authorization: Bearer` is rejected as an invalid JWT.
 * Legacy service_role JWTs work on both headers.
 * Docs: https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
 */

export class SupabaseError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
  }
}

export function supabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
}

function config() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new SupabaseError("SUPABASE_URL or SUPABASE_SECRET_KEY is not set", 503);
  return { url: url.replace(/\/$/, ""), key };
}

type Query = Record<string, string | number | boolean | undefined>;

export async function db<T = unknown>(
  path: string,
  init: { method?: "GET" | "POST" | "PATCH" | "DELETE"; query?: Query; body?: unknown; prefer?: string } = {},
): Promise<T> {
  const { url, key } = config();
  const target = new URL(`${url}/rest/v1/${path}`);
  for (const [name, value] of Object.entries(init.query ?? {})) {
    if (value !== undefined) target.searchParams.set(name, String(value));
  }
  const headers: Record<string, string> = { apikey: key, Accept: "application/json" };
  if (!key.startsWith("sb_")) headers.Authorization = `Bearer ${key}`;
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  if (init.prefer) headers.Prefer = init.prefer;

  const response = await fetch(target, {
    method: init.method ?? "GET",
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const text = await response.text();
  if (!response.ok) {
    let code: string | undefined;
    let message = text.slice(0, 300);
    try {
      const parsed = JSON.parse(text) as { code?: string; message?: string };
      code = parsed.code;
      message = parsed.message ?? message;
    } catch {
      // Not JSON; keep the raw text.
    }
    throw new SupabaseError(`Supabase ${response.status}: ${message}`, response.status, code);
  }
  return (text ? JSON.parse(text) : null) as T;
}

/** Postgres unique_violation: the row already exists (e.g. a retried webhook). */
export function isDuplicate(error: unknown): boolean {
  return error instanceof SupabaseError && (error.code === "23505" || error.status === 409);
}
