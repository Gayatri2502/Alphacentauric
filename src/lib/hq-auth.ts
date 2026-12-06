import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Password gate for /hq, the owner's agent dashboard.
 *
 * One password (HQ_PASSWORD, 12+ characters) set as a Vercel environment
 * variable. A successful login sets an httpOnly cookie holding an expiry time
 * and an HMAC of it, keyed from the password, so changing HQ_PASSWORD signs
 * everyone out. No user accounts, because only the owner uses HQ.
 */

export const HQ_COOKIE = "hq_session";
const SESSION_HOURS = 12;

function secret(): Buffer | null {
  const password = process.env.HQ_PASSWORD ?? "";
  if (password.length < 12) return null;
  return createHash("sha256").update(`alphacentauric-hq:${password}`).digest();
}

export function hqConfigured(): boolean {
  return secret() !== null;
}

function sign(expires: number, key: Buffer): string {
  return createHmac("sha256", key).update(String(expires)).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(attempt: string): boolean {
  const password = process.env.HQ_PASSWORD ?? "";
  if (password.length < 12) return false;
  // Hash both sides so the comparison is constant-time whatever the lengths.
  const h = (s: string) => createHash("sha256").update(s).digest("hex");
  return safeEqual(h(attempt), h(password));
}

export function newSessionValue(now = Date.now()): string | null {
  const key = secret();
  if (!key) return null;
  const expires = now + SESSION_HOURS * 3600_000;
  return `${expires}.${sign(expires, key)}`;
}

export function sessionValid(value: string | undefined, now = Date.now()): boolean {
  const key = secret();
  if (!key || !value) return false;
  const [expiresRaw, mac] = value.split(".");
  const expires = Number(expiresRaw);
  if (!Number.isFinite(expires) || expires < now || !mac) return false;
  return safeEqual(mac, sign(expires, key));
}

export async function isHqSignedIn(): Promise<boolean> {
  const store = await cookies();
  return sessionValid(store.get(HQ_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/hq",
  maxAge: SESSION_HOURS * 3600,
};
