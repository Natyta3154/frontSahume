import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
   productionBrowserSourceMaps: true,
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
       {
        protocol: "https",
        hostname: "media.istockphoto.com",
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'placehold.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
    protocol: 'https',
    hostname: 'images.pexels.com',
    port: '',
    pathname: '/**',
  },
  {
      protocol: "https",
      hostname: "apisahumerios.onrender.com", 
      pathname: "/**",
    },
    ],
  },
};

export default nextConfig;
