/**
 * Builds the canonical URL of a page from the URL Astro resolved for it.
 *
 * With `build.format: 'preserve'` and `trailingSlash: 'never'`, Astro resolves directory
 * index pages (e.g. `blog/index.astro`) without a trailing slash, whereas they are served
 * at `/blog/`. Other pages already resolve to their `.html` URL and are kept as is.
 *
 * @param url - The URL of the page as resolved by Astro.
 * @returns The canonical URL of the page.
 */
export const createCanonicalUrl = (url: URL): URL => {
  const canonical = new URL(url);
  const lastSegment = canonical.pathname.split('/').pop() ?? '';
  if (lastSegment !== '' && !lastSegment.includes('.')) {
    canonical.pathname += '/';
  }
  return canonical;
};
