import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { legalReady, site } from './src/data/site.ts';

// The password page (src/gate/Gate.astro) is built only when the deploy has a password; scripts/gate.mjs
// then puts every page behind it and removes it (owner, 2026-12-07).
const gate = {
  name: 'kontorship-gate',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      injectRoute({ pattern: '/gate', entrypoint: fileURLToPath(new URL('./src/gate/Gate.astro', import.meta.url)) });
    },
  },
};

export default defineConfig({
  site: site.url,
  integrations: [...(process.env.KONTORSHIP_GATE_PASSWORD ? [gate] : []), sitemap({
    filter: (page) => {
      const path = new URL(page).pathname.replace(/\/$/, '');
      // Brand is shared by its address. Legal joins the sitemap once its text is ready.
      return path !== '/brand' && path !== '/gate' && !path.includes('/404') && (legalReady || !path.endsWith('/legal'));
    },
  })],
  build: { inlineStylesheets: 'always' },
});
