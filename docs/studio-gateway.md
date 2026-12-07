# Private studio gateway

The Studio app (repo `Alphacentauric-Studio-House`, its own Vercel project) can be
opened at a private path on this domain, for example `https://alphacentauric.com/<private-path>`.
The two repos and the two Vercel projects stay separate. `src/proxy.ts` forwards
the private path to the Studio project.

The path is read from environment variables, so it is never written in this
public repo. Pick something that is hard to guess.

## Layers of protection (strongest first)

1. **Studio sign-in + Firestore rules** – the real lock. Data is only readable by the signed-in owner.
2. **Password prompt** (`STUDIO_GATE_USER` / `STUDIO_GATE_PASSWORD`) – strangers and bots can't even load the app code.
3. **Single entry point** (`STUDIO_PROXY_SECRET`) – the Studio project's own `*.vercel.app` address answers 404 unless the request came through this website.
4. **Hidden path + noindex** – keeps it out of search engines. Not security on its own.

The path is deliberately NOT listed in `robots.txt` or the sitemap: `robots.txt` is public, so listing it would reveal it.

## Setup (Vercel dashboard)

Generate the shared secret on your Mac: `openssl rand -hex 32`

**Studio project** (Settings → Environment Variables, Production):
- `STUDIO_BASE_PATH` = `/<private-path>/`
- `STUDIO_PROXY_SECRET` = the secret

**Website project** (Settings → Environment Variables, Production):
- `STUDIO_GATEWAY_PATH` = `/<private-path>` (same path)
- `STUDIO_ORIGIN` = the Studio project's production URL, e.g. `https://xyz.vercel.app`
- `STUDIO_PROXY_SECRET` = the same secret
- `STUDIO_GATE_USER` / `STUDIO_GATE_PASSWORD` = a username and a long password

Then redeploy the Studio project first, then the website.

**Firebase console** → Authentication → Settings → Authorized domains: add `alphacentauric.com`
(and `www.alphacentauric.com` if used), or Google/phone sign-in will be refused on the new address.

**Recommended:** Vercel → Website project → Firewall → add a rate-limit rule for the private path
(e.g. 30 requests per minute per IP) to slow down password guessing.

## Turning it off

Remove `STUDIO_GATEWAY_PATH` from the website project and redeploy. The path becomes a normal 404.
