/**
 * Builds the canonical URL of a page from the URL Astro resolved for it.
 *
 * Directory index pages (e.g. `blog/index.astro`) are served at `/blog/` (the web server
 * redirects `/blog` there), but with `trailingSlash: 'ignore'` Astro may resolve them without
 * a trailing slash, as the dev server does for a `/blog` request. Other pages already resolve
 * to their `.html` URL and are kept as is.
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
