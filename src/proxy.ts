import { NextResponse, type NextRequest } from "next/server";

/**
 * Private studio gateway.
 *
 * Serves the separate Studio app (its own repo and Vercel project) under a
 * private path on this domain, e.g. https://alphacentauric.com/<path>/.
 *
 * Everything comes from Vercel environment variables, so the path is NOT
 * written in this public repo:
 *   STUDIO_GATEWAY_PATH   the private path, e.g. "/my-private-path"
 *   STUDIO_ORIGIN         the Studio project's own URL, e.g. "https://xyz.vercel.app"
 *   STUDIO_PROXY_SECRET   shared with the Studio project; it refuses requests without it
 *   STUDIO_GATE_USER      optional extra lock: browser username/password prompt
 *   STUDIO_GATE_PASSWORD  (both must be set to turn the prompt on)
 * If STUDIO_GATEWAY_PATH or STUDIO_ORIGIN is missing, the gateway is off and
 * the path is an ordinary 404.
 *
 * The real protection is still the Studio app's own sign-in and Firestore rules.
 * The hidden path and the password prompt only keep bots and strangers from
 * loading the app at all.
 */

function gatewayPath(): string | null {
  const raw = (process.env.STUDIO_GATEWAY_PATH ?? "").trim().replace(/^\/+|\/+$/g, "");
  if (!raw || !/^[A-Za-z0-9._~-]+(\/[A-Za-z0-9._~-]+)*$/.test(raw)) return null;
  return `/${raw}`;
}

function studioOrigin(): URL | null {
  try {
    const url = new URL(process.env.STUDIO_ORIGIN ?? "");
    return url.protocol === "https:" || url.hostname === "localhost" || url.hostname === "127.0.0.1" ? url : null;
  } catch {
    return null;
  }
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function passesGate(request: NextRequest): boolean {
  const user = process.env.STUDIO_GATE_USER;
  const password = process.env.STUDIO_GATE_PASSWORD;
  if (!user || !password) return true;
  const header = request.headers.get("authorization") ?? "";
  if (!header.startsWith("Basic ")) return false;
  let decoded = "";
  try {
    decoded = atob(header.slice(6));
  } catch {
    return false;
  }
  const split = decoded.indexOf(":");
  if (split < 0) return false;
  // Check both parts every time so a wrong username takes as long as a wrong password.
  const userOk = sameText(decoded.slice(0, split), user);
  const passOk = sameText(decoded.slice(split + 1), password);
  return userOk && passOk;
}

const PRIVATE_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
};

export function proxy(request: NextRequest) {
  const base = gatewayPath();
  const origin = studioOrigin();
  if (!base || !origin) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  if (pathname !== base && !pathname.startsWith(`${base}/`)) return NextResponse.next();

  if (!passesGate(request)) {
    return new NextResponse("Authentication required", {
      status: 401,
      headers: { ...PRIVATE_HEADERS, "WWW-Authenticate": 'Basic realm="Private", charset="UTF-8"' },
    });
  }

  const target = new URL(origin.href);
  // Next.js already drops the trailing slash, so "<base>" is the app's home page.
  target.pathname = pathname.slice(base.length) || "/";
  target.search = search;

  const headers = new Headers(request.headers);
  // The Studio app does not need the website's cookies or the gate password.
  headers.delete("authorization");
  headers.delete("cookie");
  const secret = process.env.STUDIO_PROXY_SECRET;
  if (secret) headers.set("x-studio-proxy-secret", secret);

  const response = NextResponse.rewrite(target, { request: { headers } });
  for (const [key, value] of Object.entries(PRIVATE_HEADERS)) response.headers.set(key, value);
  return response;
}

export const config = {
  // Skip Next's own files; every other path is checked against the private path above.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
