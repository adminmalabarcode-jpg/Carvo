import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // older addresses, now one Shop page
  redirects: async () => [
    { source: "/categories", destination: "/shop", permanent: false },
    { source: "/c/:slug", destination: "/shop?c=:slug", permanent: false },
    { source: "/search", destination: "/shop", permanent: false },
  ],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
