import type { NextConfig } from "next";

const pages = process.env.NEXT_PUBLIC_CLOUDFLARE_STATIC === "1";

const nextConfig: NextConfig = {
  ...(pages ? { output: "export", trailingSlash: true } : {}),
  reactStrictMode: true,
  ...(pages ? { images: { unoptimized: true } } : {}),
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

export default nextConfig;
