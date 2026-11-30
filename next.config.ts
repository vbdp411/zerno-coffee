import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // CSS небольшой (~15 КБ gzip): встраиваем в HTML, чтобы не блокировать первую отрисовку.
  experimental: { inlineCss: true },
};

export default nextConfig;
