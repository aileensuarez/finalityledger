import type { NextConfig } from "next";
const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Preserve the internal origin for rewrites behind a TLS-terminating proxy.
  // Otherwise Next normalizes loopback IPs to localhost and treats the rewrite as external.
  skipProxyUrlNormalize: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  experimental: {
    authInterrupts: true,
    serverActions: { bodySizeLimit: "16kb" },
  },
  async headers() {
    return [
      ...(process.env.INDEXABLE === "true" ? [{
        source: "/",
        headers: [{ key: "Vary", value: "Accept" }, { key: "Link", value: `<${process.env.NEXT_PUBLIC_BASE_PATH || ""}/llms.txt>; rel="describedby"; type="text/plain"` }],
      }] : []),
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          ...(process.env.INDEXABLE === "true" && process.env.SITE_URL?.startsWith("https://")
            ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
            : []),
          ...(process.env.NODE_ENV === "production"
            ? [{
                key: "Content-Security-Policy",
                // Next.js uses inline scripts for streamed markup and hydration.
                value: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
              }]
            : []),
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};
export default config;
