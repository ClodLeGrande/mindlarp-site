/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  allowedDevOrigins: [
    'ais-dev-c64ethnyxmvllyh5fdmj5o-570492387513.us-west2.run.app',
    'ais-pre-c64ethnyxmvllyh5fdmj5o-570492387513.us-west2.run.app',
    '*.us-west2.run.app',
    '*.run.app',
    'localhost',
  ],
};

export default nextConfig;
