/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['three', '@splinetool/react-spline', '@splinetool/runtime'],
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

export default nextConfig;
