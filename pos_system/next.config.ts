import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

// Agar HP di jaringan yang sama bisa membuka server dev lewat IP laptop ini.
const ipLokal = Object.values(networkInterfaces())
  .flatMap((daftar) => daftar ?? [])
  .filter((a) => a.family === "IPv4" && !a.internal)
  .map((a) => a.address);

const nextConfig: NextConfig = {
  allowedDevOrigins: ipLokal,
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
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
