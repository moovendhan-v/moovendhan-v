import { pageDates } from './lib/page-dates.mjs';

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    PAGE_DATES: pageDates({
      '/': ['app/page.tsx', 'content/site.json'],
      '/about': ['app/about', 'lib/facts.ts', 'content/site.json'],
      '/gallery': ['app/gallery', 'components/gallery-view.tsx'],
      '/contact': ['app/contact'],
    }),
  },
  // Keep old links working.
  async redirects() {
    return [
      { source: '/projects', destination: '/#projects', permanent: false },
      { source: '/blog', destination: '/blogs', permanent: false },
    ];
  },
};

export default nextConfig;
