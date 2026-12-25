import type { MetadataRoute } from 'next';
import { content } from '@/lib/content';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] },
    sitemap: new URL('/sitemap.xml', content.profile.url).href,
  };
}
