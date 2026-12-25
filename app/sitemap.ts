import type { MetadataRoute } from 'next';
import { content } from '@/lib/content';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/blogs', '/youtube', '/gallery', '/contact'].map((path) => ({ url: new URL(path, content.profile.url).href }));
}
