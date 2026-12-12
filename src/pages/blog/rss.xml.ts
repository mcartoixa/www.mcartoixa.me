import type { APIContext } from 'astro';
import { createExcerpt, createRssFeed, getBlogPosts } from "../../utils/blog.js";

/**
 * Serves the site-wide RSS feed, with each item carrying a truncated plain-text excerpt.
 */
export async function GET(context: APIContext) {
  return createRssFeed(context, await getBlogPosts(), (post, trackingPixel) => `${createExcerpt(post).substring(0, 500)}...${trackingPixel}`);
}
