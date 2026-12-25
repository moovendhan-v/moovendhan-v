import { content } from './content';
import type { Content } from './schema';

type Article = Content['articles'][number];

interface Entry {
  title: { $t: string };
  link: { rel: string; href: string }[];
  category?: { term: string }[];
  media$thumbnail?: { url: string };
}

const topic = (labels: string[]) => {
  const has = (pattern: RegExp) => labels.some((l) => pattern.test(l));
  if (has(/security|owasp|jwt|injection/i)) return 'Security';
  if (has(/^aws|terraform|cloud/i)) return 'AWS';
  if (has(/tool|markdown/i)) return 'Tools';
  return 'Backend';
};

/** Blog links compare without the protocol: Blogger answers with either. */
const path = (url: string) => url.replace(/^https?:\/\//, '');

let cache: { at: number; posts: Article[] } | undefined;

/** The blog's public feed. Needs no key. */
async function feed(): Promise<Article[]> {
  if (cache && Date.now() - cache.at < 3_600_000) return cache.posts;
  try {
    const url = new URL('/feeds/posts/default?alt=json&max-results=30', content.socials.blog);
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = (await res.json()) as { feed: { entry?: Entry[] } };
    const posts = (data.feed.entry ?? [])
      // Unlabelled entries are pages about the blog, not articles.
      .filter((e) => e.category?.length)
      .map((e) => ({
        title: e.title.$t,
        href: e.link.find((l) => l.rel === 'alternate')?.href ?? content.socials.blog,
        category: topic(e.category!.map((c) => c.term)),
        image: e.media$thumbnail?.url.replace(/\/s\d+[^/]*-c\//, '/s640/').replace(/=s\d+[^=/]*$/, '=s640') ?? '/images/blog.webp',
      }));
    cache = { at: Date.now(), posts };
  } catch (error) {
    console.error('Blog feed failed:', error);
    // Keep what we had, and try again in five minutes.
    cache = { at: Date.now() - 3_300_000, posts: cache?.posts ?? [] };
  }
  return cache.posts;
}

/** Newest posts from the blog. A matching card in the content file overrides its title, topic and image. */
export async function getArticles(): Promise<Article[]> {
  const posts = await feed();
  if (!posts.length) return content.articles;
  const cards = new Map(content.articles.map((a) => [path(a.href), a]));
  const listed = new Set(posts.map((p) => path(p.href)));
  return [
    ...posts.map((p) => cards.get(path(p.href)) ?? p),
    ...content.articles.filter((a) => !listed.has(path(a.href))),
  ];
}
