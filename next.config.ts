import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Exportación estática lista para empaquetar con Capacitor (Android / iOS)
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
