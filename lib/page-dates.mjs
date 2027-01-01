// When the files of each page last changed on this branch, for the sitemap. Search engines only trust dates that are true, so
// without the Git history there is no date: Cloudflare may clone only the last commit, and the rest is fetched there.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60_000 }).trim();
const shallow = () => git('rev-parse', '--is-shallow-repository') === 'true';

/** From { '/about': ['app/about'] } to { '/about': '2027-01-01T05:41:04+00:00' }, as text for `env`. */
export function pageDates(pages) {
  for (const file of Object.values(pages).flat()) if (!existsSync(file)) throw new Error(`There is no ${file}`);
  try {
    if (shallow() && process.env.WORKERS_CI) git('fetch', '--unshallow', '--filter=blob:none', 'origin');
    if (shallow()) return '{}';
    return JSON.stringify(Object.fromEntries(Object.entries(pages).map(([path, files]) => [path, git('log', '-1', '--first-parent', '--format=%cI', '--', ...files) || undefined])));
  } catch {
    return '{}';
  }
}
