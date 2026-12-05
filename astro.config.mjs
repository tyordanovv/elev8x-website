import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Static build for GitHub Pages. Every URL ends in a slash and is served
// from a folder index.html, which matches how GitHub Pages resolves paths.
export default defineConfig({
  site: 'https://elev8x.eu',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Pages that moved. GitHub Pages has no server redirects, so these are small pages that forward
  // at once and name the new address as canonical.
  redirects: {
    '/solutions/claude-code/': '/services/claude-code/',
    '/de/loesungen/claude-code/': '/de/leistungen/claude-code/',
    '/bg/resheniya/claude-code/': '/bg/uslugi/claude-code/',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
    }),
  ],
});
