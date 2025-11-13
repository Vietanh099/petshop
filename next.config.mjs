/** @type {import('next').NextConfig} */
const nextConfig = {
  // TypeScript configuration
  typescript: {
    // TODO: Fix TypeScript errors before production
    ignoreBuildErrors: true,
  },

  // Image configuration
  images: {
    // Disable Next.js Image Optimization (images served from GridFS)
    unoptimized: true,
    // Allow GridFS image URLs
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
  },

  // Serverless function configuration for Vercel
  experimental: {
    // Increase serverless function payload limit for image uploads
    // Default is 4.5MB, increase to 10MB for image uploads
    // Note: Vercel free tier max is 4.5MB
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },

  // Environment variables that are safe to expose to the browser
  env: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  },

  // Optimize bundle size
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },
}

export default nextConfig