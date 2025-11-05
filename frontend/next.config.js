/** @type {import('next').NextConfig} */
const nextConfig = {
  // Use static export for budget VPS (saves memory)
  // Uncomment for static export:
  // output: 'export',

  // Or use standalone for SSR (more features, more memory)
  output: 'standalone',

  // Image optimization
  images: {
    // For static export, disable image optimization
    // unoptimized: true,

    // For SSR, configure domains
    domains: ['localhost', 'yourdomain.com'],
  },

  // Disable source maps in production
  productionBrowserSourceMaps: false,

  // Compression
  compress: true,

  // SWC minification (faster)
  swcMinify: true,

  // React strict mode
  reactStrictMode: true,

  // Environment variables exposed to browser
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
    NEXT_PUBLIC_WS_URL: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001',
  },

  // Webpack configuration
  webpack: (config, { isServer }) => {
    // PDF.js worker configuration
    config.resolve.alias.canvas = false;
    config.resolve.alias.encoding = false;

    return config;
  },

  // Experimental features
  experimental: {
    // Server actions
    serverActions: true,
  },
};

module.exports = nextConfig;
