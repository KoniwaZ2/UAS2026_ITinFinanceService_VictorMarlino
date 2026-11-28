import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

// Agar HP di jaringan yang sama bisa membuka server dev lewat IP laptop ini.
const ipLokal = Object.values(networkInterfaces())
  .flatMap((daftar) => daftar ?? [])
  .filter((a) => a.family === "IPv4" && !a.internal)
  .map((a) => a.address);

// Hanya foto dari bucket foto-menu proyek Supabase ini yang boleh dioptimasi next/image.
const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const polaFoto = URL.canParse(urlSupabase) ? [new URL("/storage/v1/object/public/foto-menu/**", urlSupabase)] : [];

const nextConfig: NextConfig = {
  allowedDevOrigins: ipLokal,
  images: { remotePatterns: polaFoto },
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
