const production = process.env.NODE_ENV === "production";
const contentSecurityPolicy = [
  "default-src 'self'",
  // Next's statically generated pages include inline hydration scripts.
  `script-src 'self' 'unsafe-inline'${production ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com https://cdn.21st.dev",
  "font-src 'self'",
  `connect-src 'self' https://cdn.jsdelivr.net${production ? "" : " ws:"}`,
  "media-src 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' mailto:",
].join("; ");

// The private studio path (see src/proxy.ts) serves a different app with its
// own security headers, so the website's headers must not be added there.
// Read from the environment so the path is not written in this public repo.
const studioPath = (process.env.STUDIO_GATEWAY_PATH ?? "").trim().replace(/^\/+|\/+$/g, "");
const studioPathOk = /^[A-Za-z0-9._~-]+(\/[A-Za-z0-9._~-]+)*$/.test(studioPath);
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const sitePaths = studioPathOk
  ? `/:path((?!${escapeRegex(studioPath)}(?:/|$)).*)`
  : "/:path*";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/photo-**" },
      { protocol: "https", hostname: "cdn.21st.dev", pathname: "/assets/mirror/**" },
    ],
  },
  async headers() {
    return [{
      source: sitePaths,
      headers: [
        { key: "Content-Security-Policy", value: contentSecurityPolicy },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }, {
      source: "/contact",
      headers: [{
        key: "Content-Security-Policy",
        value: contentSecurityPolicy.replace(
          "frame-src 'none'",
          "frame-src https://calendar.google.com/calendar/appointments/",
        ),
      }],
    }];
  },
};

export default nextConfig;
