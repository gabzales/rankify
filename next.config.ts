import type { NextConfig } from "next";

const securityHeaders = [
  // Prevent the site from being embedded in an <iframe> on another origin —
  // stops clickjacking attacks against login/admin pages.
  { key: "X-Frame-Options", value: "DENY" },
  // Stop the browser from MIME-sniffing a response away from its declared
  // Content-Type (blocks some XSS vectors via disguised uploads).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Don't leak the full referrer URL (which may contain tokens/ids in the
  // path) to third-party sites linked from this app.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Disable powerful browser APIs this app never uses.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Force HTTPS for a year, including subdomains, once a browser has seen
  // this header once (only meaningful once actually served over HTTPS,
  // which Vercel does by default).
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Next.js needs 'unsafe-inline' for its hydration bootstrap script;
      // Turnstile's own script is loaded from challenges.cloudflare.com.
      "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://challenges.cloudflare.com",
      "frame-src https://challenges.cloudflare.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
