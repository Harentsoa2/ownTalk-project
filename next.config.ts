import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "@openai/realtime-api-beta",
    "@stream-io/openai-realtime-api",
    "ws",
  ],
};

export default nextConfig;
