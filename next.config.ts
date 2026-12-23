import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**", // Allows any hostname
        port: "",
        pathname: "/**", // Allows any pathname
      },
      {
        protocol: 'https',
        hostname: 'kart.heavenkart.online',
      },
    ],
  },
  env: {
    API_ENDPOINT: process.env.API_ENDPOINT,
    ASSET_ENDPOINS: process.env.ASSET_ENDPOINS,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    DEMO_USER: process.env.DEMO_USER,
    DEMO_PASSWORD: process.env.DEMO_PASSWORD
  }
};

export default nextConfig;
