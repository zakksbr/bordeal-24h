import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Les photos des annonces passent par une Server Action (6 x 4 Mo max).
      bodySizeLimit: "25mb",
    },
  },
};

export default nextConfig;
