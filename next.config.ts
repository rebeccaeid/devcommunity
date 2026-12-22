import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components is deliberately off: each route declares its strategy with
  // `revalidate` / request-time APIs, so static, ISR and dynamic stay explicit.
  cacheComponents: false,
  serverExternalPackages: ["mongoose"],
  images: {
    // Only the two OAuth providers can supply avatars.
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
