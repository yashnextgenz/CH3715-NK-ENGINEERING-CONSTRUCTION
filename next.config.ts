import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // AVIF is a little smaller but takes seconds to encode on a first visit.
    formats: ["image/webp"],
    // Close steps, so phones are not sent much more than they can show. The
    // originals are 2200px wide, so nothing larger is worth making.
    deviceSizes: [640, 750, 828, 1080, 1280, 1536, 1920, 2200],
    // 55 is for photographs that sit faintly behind text.
    qualities: [55, 75],
    // Photo file names are content-hashed, so optimised copies can live long.
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  turbopack: {
    // The parent folder has its own lockfile, so pin the root to this project.
    root: path.resolve(process.cwd()),
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"] } },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
