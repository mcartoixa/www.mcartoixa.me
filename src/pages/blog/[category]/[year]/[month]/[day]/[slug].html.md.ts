import { Response } from 'node-fetch-native';
import type { APIContext, GetStaticPaths } from 'astro';
import { createUri, getBlogPostStaticPaths, getCategory, rewriteMarkdownImageSources } from '../../../../../../utils/blog.js';
import type { BlogPostProps } from '../../../../../../utils/blog.js';

export const getStaticPaths = getBlogPostStaticPaths satisfies GetStaticPaths;

/**
 * Serves the plain-markdown representation of a blog post, with its image
 * sources rewritten to their built location.
 */
export async function GET(astro: APIContext<BlogPostProps>) {
  const { post } = astro.props;
  const category = await getCategory(post);

  const ret = `
# ${post.data.title}

URL: ${createUri(post)}
Published: ${post.data.date}
Category: ${category?.data.title}

${rewriteMarkdownImageSources(post.body ?? '')}
  `.trim();

  return new Response(ret, {
    headers: {
      'Content-Type': 'text/plain; charset=UTF-8',
    },
  });
}
