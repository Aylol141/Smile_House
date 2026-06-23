/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    serverComponentsExternalPackages: ['mssql', 'msnodesqlv8'],
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
