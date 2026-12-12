import { URL } from "url";
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection, getEntry } from "astro:content";
import type { CollectionEntry } from "astro:content";
import MarkdownIt from "markdown-it";
import replaceLinkPlugin from 'markdown-it-replace-link';
import { convert } from "html-to-text";
import { createPostRouteParams, resolveImageSrc, sortPostsByDate } from "./blog.core.js";
import type { MarkdownLinkToken } from "./blog.core.js";
import type { NavLink } from "../types";

export { rewriteMarkdownImageSources } from "./blog.core.js";

/** The props of a blog post page or endpoint. */
export type BlogPostProps = { post: CollectionEntry<'blogPosts'> };

/**
 * Loads the blog posts, most recent first.
 *
 * @param filter - Keeps only the posts it returns `true` for; all posts when omitted.
 * @returns The sorted blog posts.
 */
export const getBlogPosts = async (filter?: (post: CollectionEntry<'blogPosts'>) => boolean): Promise<CollectionEntry<'blogPosts'>[]> =>
  sortPostsByDate(await getCollection('blogPosts', filter));

/**
 * Builds the static paths of the blog post pages and endpoints, one per post.
 *
 * @returns The route parameters and props of every blog post.
 */
export const getBlogPostStaticPaths = async () =>
  (await getBlogPosts()).map(post => ({
    params: createPostRouteParams(post),
    props: { post } satisfies BlogPostProps
  }));

/**
 * Builds the sidebar navigation links to the given blog posts.
 *
 * @param posts - The blog posts, in display order.
 * @returns One link per post.
 */
export const createBlogPostLinks = (posts: CollectionEntry<'blogPosts'>[]): NavLink[] =>
  posts.map(p => ({
    href: createUri(p).pathname,
    title: p.data.title,
    icon: 'fa7-solid:file-pen'
  }));

/**
 * Serves an RSS feed of the given blog posts.
 *
 * @param context - The context of the feed endpoint.
 * @param posts - The blog posts, in feed order.
 * @param describe - Builds the description of an item, which must include the given analytics tracking pixel.
 * @returns The RSS feed response.
 */
export const createRssFeed = (
  context: APIContext,
  posts: CollectionEntry<'blogPosts'>[],
  describe: (post: CollectionEntry<'blogPosts'>, trackingPixel: string) => string
) => rss({
  title: 'Mathieu Cartoixa',
  description: "Mathieu Cartoixa's blog",
  site: context.site!,
  xmlns: {
    atom: 'http://www.w3.org/2005/Atom'
  },
  customData: `<atom:link href="${context.url}" rel="self" type="application/rss+xml"/>`,
  items: posts.map(post => ({
    title: post.data.title,
    pubDate: post.data.date,
    description: describe(post, `<img src="https://tinylytics.app/pixel/YTpdtwVFGaXTzYyCjW1Z.gif?path=${createUri(post).pathname}" alt="" width="1" height="1" />`),
    link: createUri(post).toString()
  }))
});

const parser = new MarkdownIt().use(replaceLinkPlugin, {
  processHTML: true,
  replaceLink: (link: string, _env: unknown, token?: MarkdownLinkToken) => resolveImageSrc(link, token)
});

/**
 * Renders a blog post to a plain-text excerpt, stripping links, images and figures.
 *
 * @param post - The blog post entry.
 * @returns The post body rendered as plain text.
 * @see https://chenhuijing.com/blog/creating-excerpts-in-astro/
 */
export const createExcerpt = (post: CollectionEntry<'blogPosts'>): string => {
  const html = parser.render(post.body ?? '');
  const options = {
    wordwrap: null,
    selectors: [
      { selector: 'a', options: { ignoreHref: true } },
      { selector: 'img', format: 'skip' },
      { selector: 'figure', format: 'skip' }
    ]
  };
  const text = convert(html, options);
  return convert(text, options);
};

/**
 * Renders a blog post body to HTML, rewriting image sources to their built location.
 *
 * @param post - The blog post entry.
 * @returns The post body rendered as HTML.
 */
export const createHtmlContent = (post: CollectionEntry<'blogPosts'>): string => {
  return parser.render(post.body ?? '');
};

/**
 * Builds the canonical URL of a blog post from its category and publication date.
 *
 * @param post - The blog post entry.
 * @returns The canonical `.html` URL of the post.
 */
export const createUri = (post: CollectionEntry<'blogPosts'>): URL => {
  const { category, year, month, day, slug } = createPostRouteParams(post);
  return new URL(`${import.meta.env.SITE}/blog/${category}/${year}/${month}/${day}/${slug}.html`);
}

/**
 * Resolves the category entry a blog post belongs to.
 *
 * @param post - The blog post entry.
 * @returns The referenced category entry.
 */
export const getCategory = (post: CollectionEntry<'blogPosts'>) => getEntry(post.data.category);
