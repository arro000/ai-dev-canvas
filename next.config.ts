import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    // Konva needs canvas module which doesn't work in SSR
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
