import type { NextConfig } from 'next';

// GitHub Pages 정적 배포: NEXT_PUBLIC_BASE_PATH=/pig-ate-universe 로 빌드
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
