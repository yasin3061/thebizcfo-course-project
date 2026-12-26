import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This folder is the whole app, even while it sits inside a bigger repo.
  turbopack: { root: import.meta.dirname },
  // The SQLite driver is a native module, so Node loads it instead of the bundler.
  serverExternalPackages: ["better-sqlite3"],
  poweredByHeader: false,
  devIndicators: false,
  // Both of these stop `next dev` writing its own AGENTS.md into the project.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
