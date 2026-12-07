import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { legalReady, site } from './src/data/site.ts';

export default defineConfig({
  site: site.url,
  integrations: [sitemap({
    filter: (page) => {
      const path = new URL(page).pathname.replace(/\/$/, '');
      // Brand is shared by its address. Legal joins the sitemap once its text is ready.
      return path !== '/brand' && !path.includes('/404') && (legalReady || !path.endsWith('/legal'));
    },
  })],
  build: { inlineStylesheets: 'always' },
});
