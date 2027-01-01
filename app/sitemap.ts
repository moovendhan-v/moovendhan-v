import type { MetadataRoute } from 'next';
import { content } from '@/lib/content';

/** The pages, with the day each changed (next.config.mjs). The blog and video pages change by themselves, so they have no day. */
export default function sitemap(): MetadataRoute.Sitemap {
  const dates: Record<string, string | undefined> = JSON.parse(process.env.PAGE_DATES!);
  return ['/', '/about', '/blogs', '/youtube', '/gallery', '/contact'].map((path) => ({ url: new URL(path, content.profile.url).href, lastModified: dates[path] }));
}
