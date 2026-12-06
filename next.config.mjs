/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'image.tmdb.org' },
    ],
  },
  outputFileTracingIncludes: {
    '/*': ['./data/imdb-ratings.json'],
  },
};

export default nextConfig;
