import withSerwistInit from "@serwist/next";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
};

const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  // Service worker only ships in production/Docker builds -- registering
  // one in `next dev` just causes stale-cache confusion during development.
  disable: process.env.NODE_ENV === "development",
});

export default withSerwist(nextConfig);
