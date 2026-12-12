import { defineConfig } from 'astro/config';
import icon from "astro-icon";
import mdx from '@astrojs/mdx';
import robots from 'astro-robots-txt';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import yaml from '@rollup/plugin-yaml';
import { viteStaticCopy } from 'vite-plugin-static-copy';

// https://astro.build/config
export default defineConfig({
  build: {
    assets: 'assets',
    format: 'preserve'
  },
  cacheDir: '.tmp/astro-cache',
  integrations: [
    icon(),
    mdx(),
    robots(),
    sitemap({
      // https://github.com/withastro/astro/issues/15526
      serialize(item) {
        if (item.url.endsWith('/blog')) {
          item.url += '/';
        }
        if (!item.url.endsWith('/')) {
          item.url += '.html';
        }
        return item;
      }
    })
  ],
  output: 'static',
  outDir: './tmp/bin/dist',
  site: 'https://www.mcartoixa.me',
  trailingSlash: 'ignore',
  vite: {
    plugins: [
      tailwindcss(),
      // Legacy blog support
      viteStaticCopy({
        targets: [
          {
            src: 'src/data/blog/**/*.(jpg|jpeg|png|gif|webp|svg|webp)',
            dest: 'assets/images',
            rename: { stripBase: 3 }
          }
        ]
      }),
      yaml()
    ],
    server: {
      watch: {
        ignored: ['**/.tmp/**/*', '**/tmp/**/*']
      }
    }
  }
});
