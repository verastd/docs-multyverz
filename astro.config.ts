import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';
import { docsMarkdownPlugins } from './src/lib/markdown';

export default defineConfig({
  trailingSlash: 'never',
  integrations: [mdx()],
  markdown: {
    shikiConfig: {
      theme: 'catppuccin-mocha',
      wrap: true,
    },
    processor: satteri({
      hastPlugins: [docsMarkdownPlugins],
    }),
  },
  vite: {
    resolve: {
      alias: {
        '@components': fileURLToPath(new URL('./src/components', import.meta.url)),
      },
    },
  },
});
