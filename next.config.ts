import type { NextConfig } from "next";
import { withSerwist } from "@serwist/turbopack";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_TOSS_BUILD: process.env.TOSS_BUILD === "1" ? "1" : "0",
  },
  ...(process.env.TOSS_BUILD === "1" ? {
    output: "export",
    distDir: "dist",
    images: { unoptimized: true },
  } : {
    async headers() {
      return [{
        source: "/serwist/sw.js",
        headers: [{ key: "Service-Worker-Allowed", value: "/" }],
      }];
    },
  }),
};

export default withSerwist(nextConfig);
