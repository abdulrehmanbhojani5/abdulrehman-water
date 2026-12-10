import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serverless-friendly: keep Node APIs available for Mongoose
  serverExternalPackages: ["mongoose", "bcryptjs"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
