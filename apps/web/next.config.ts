import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@minebrain/shared", "@minebrain/database"],
};

export default nextConfig;
