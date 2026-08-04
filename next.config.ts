import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },
  redirects: async () => [
    {
      source: "/",
      destination: "/blog",
      permanent: true,
    },
  ],
}

export default nextConfig
