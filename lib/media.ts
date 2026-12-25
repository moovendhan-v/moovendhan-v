const CDN = 'https://cdn.jsdelivr.net/gh/moovendhan-v/moovendhan-v@main/public';

/**
 * Photos are served from this repository through jsDelivr. jsDelivr caches a branch for hours,
 * so replace a picture under a new file name (the admin page does this by itself).
 */
export function media(path: string) {
  const fromRepo = path.startsWith('/uploads/') || path.startsWith('/images/');
  return fromRepo && process.env.NODE_ENV === 'production' ? CDN + path : path;
}
