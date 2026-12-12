const dateStartRegex = /^(\d{4})/;
const uriSchemeRegex = /^[a-z][a-z0-9+.-]*:/i;
const relativePrefixRegex = /^\.\//;
const markdownImageRegex = /(!\[[^\]]*\]\()([^)\s]+)((?:\s[^)]*)?\))/g;

/** A markdown-it token, of which only the tag is relevant when rewriting links. */
export interface MarkdownLinkToken {
  tag?: string;
}

/** A blog post, of which only the publication date is relevant when sorting or grouping by date. */
export interface DatedPost {
  data: { date: Date };
}

/** A blog post, of which only the fields that make up its URL are relevant. */
export interface RoutablePost extends DatedPost {
  id: string;
  data: { category: { id: string }; date: Date };
}

/**
 * The route parameters of a blog post page: `/blog/[category]/[year]/[month]/[day]/[slug]`.
 *
 * A type alias rather than an interface, so that it is assignable to Astro's `Params`.
 */
export type PostRouteParams = {
  category: string;
  year: string;
  month: string;
  day: string;
  slug: string | undefined;
};

/** The blog posts published during a given year. */
export interface YearPosts<T extends DatedPost> {
  year: number;
  posts: T[];
}

/**
 * Sorts blog posts by publication date, most recent first.
 *
 * @param posts - The blog posts, in any order. The array is not modified.
 * @returns The sorted blog posts.
 */
export const sortPostsByDate = <T extends DatedPost>(posts: T[]): T[] =>
  [...posts].sort((p1, p2) => p2.data.date.getTime() - p1.data.date.getTime());

/**
 * Groups blog posts by publication year, most recent year and post first.
 *
 * @param posts - The blog posts, in any order.
 * @returns One group per year that has at least one post.
 */
export const groupPostsByYear = <T extends DatedPost>(posts: T[]): YearPosts<T>[] =>
  Array.from(Map.groupBy(sortPostsByDate(posts), p => p.data.date.getFullYear()), ([year, posts]) => ({ year, posts }));

/**
 * Builds the route parameters of a blog post page from its category and publication date.
 *
 * The slug is the post file name without its leading `YYYY-MM-DD-` date prefix.
 *
 * @param post - The blog post.
 * @returns The route parameters of the post page.
 */
export const createPostRouteParams = (post: RoutablePost): PostRouteParams => ({
  category: post.data.category.id,
  year: post.data.date.getFullYear().toString(),
  month: (post.data.date.getMonth() + 1).toString().padStart(2, '0'),
  day: post.data.date.getDate().toString().padStart(2, '0'),
  slug: post.id.split('/').pop()?.substring(11)
});

/**
 * Rewrites a blog image link to its built location under `/assets/images`.
 *
 * Absolute URLs (any URI scheme) are left untouched. Relative links lose their
 * optional `./` prefix and gain a year directory when the file name starts with
 * one, matching how the images are copied (cf. `astro.config.mjs`).
 *
 * @param link - The link as written in the markdown source.
 * @returns The rewritten link, or the original when it is an absolute URL.
 */
export const resolveImageLink = (link: string): string => {
  if (uriSchemeRegex.test(link)) return link;
  const file = link.replace(relativePrefixRegex, '');
  const yearMatch = dateStartRegex.exec(file);
  return `/assets/images/${yearMatch ? `${yearMatch[1]}/${file}` : file}`;
};

/**
 * Rewrites a markdown-it link, only when it belongs to an image token.
 *
 * @param link - The link as written in the markdown source.
 * @param token - The markdown-it token for the link; only `img` tokens are rewritten.
 * @returns The rewritten link, or the original when it is not a rewritable image link.
 */
export const resolveImageSrc = (link: string, token?: MarkdownLinkToken): string =>
  token?.tag === 'img' ? resolveImageLink(link) : link;

/**
 * Rewrites every image source in a markdown document with {@link resolveImageLink},
 * leaving the surrounding markdown (including link targets) untouched.
 *
 * @param markdown - The raw markdown source.
 * @returns The markdown with image sources rewritten.
 */
export const rewriteMarkdownImageSources = (markdown: string): string =>
  markdown.replace(markdownImageRegex, (_match, before, link, after) => `${before}${resolveImageLink(link)}${after}`);
