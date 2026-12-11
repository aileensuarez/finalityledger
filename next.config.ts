import type { NextConfig } from "next";
const config: NextConfig = {
  output: "standalone",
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
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};
export default config;
