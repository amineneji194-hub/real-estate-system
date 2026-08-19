import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // better-sqlite3 est un module natif : il doit rester hors du bundle serveur.
  serverExternalPackages: ["better-sqlite3"],
  experimental: {
    optimizePackageImports: ["framer-motion"],
  },
};

export default nextConfig;
