import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ── Vercel / Production ──────────────────────────────────────
  // Produces a minimal standalone bundle — faster cold starts on Vercel.
  output: "standalone",

  // Keep Prisma's native binaries and pg out of the webpack bundle.
  // Required when using @prisma/adapter-pg (driver-adapter mode).
  serverExternalPackages: ["@prisma/client", "prisma", "pg"],

  // ── Image Optimisation ───────────────────────────────────────
  images: {
    // Allow Clerk-hosted profile pictures
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.clerk.com",
      },
      {
        protocol: "https",
        hostname: "images.clerk.dev",
      },
    ],
  },

  // ── Logging ──────────────────────────────────────────────────
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
};

export default nextConfig;
