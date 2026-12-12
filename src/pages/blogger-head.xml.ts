import { Response } from 'node-fetch-native';
import { createUri, getBlogPosts } from "../utils/blog.js";

/**
 * Serves the `<head>` fragment injected into the Blogger template, mapping each
 * blog post URL to its canonical link.
 */
export async function GET() {
  const blogPosts = await getBlogPosts();
  const ret = `<head>
${blogPosts.map((post, index) => {
    const postUrl = createUri(post).toString();
    const tag = index === 0 ? `<b:if cond='data.blog.url == &quot;${postUrl}&quot;'>` : `<b:elseif cond='data.blog.url == &quot;${postUrl}&quot;'/>`;
    return `  ${tag}
    <link href='${postUrl}' rel='canonical'/>
    <!--meta content='0; url=${postUrl}' http-equiv='refresh'/-->`;
  }).join('\n')}
  <b:else />
    <link expr:href='data:view.url.canonical' rel='canonical'/>
  </b:if>
</head>`;
  return new Response(ret, {
    headers: {
      'Content-Type': 'application/xml',
    },
  });
}
