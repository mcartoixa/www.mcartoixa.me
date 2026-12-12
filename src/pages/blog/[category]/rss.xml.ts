import { getCollection } from 'astro:content';
import type { APIContext, GetStaticPaths } from 'astro';
import { createHtmlContent, createRssFeed, getBlogPosts } from '../../../utils/blog.js';

export const getStaticPaths = (async () => {
  const blogCategories = Array.from(new Set((await getCollection('blogPosts')).map((p) => p.data.category.id)));
  return blogCategories.map(category => ({
    params: {
      category: category
    }
  }));
}) satisfies GetStaticPaths;

/**
 * Serves the per-category RSS feed, with each item carrying the post's full HTML content.
 */
export async function GET(context: APIContext) {
  const blogPosts = await getBlogPosts(({ data }) => data.category.id === context.params.category);
  return createRssFeed(context, blogPosts, (post, trackingPixel) => `<![CDATA[${createHtmlContent(post)}${trackingPixel}]]>`);
}
