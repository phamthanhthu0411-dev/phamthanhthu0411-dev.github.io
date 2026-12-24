import { rm } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// On GitHub, SITE and BASE come from the Pages settings, so there is no user name or
// repository name to fill in, and a custom domain works without changing this file.
const { email } = JSON.parse(readFileSync(new URL('./data/contact.json', import.meta.url), 'utf8'));

/** Without a public email there is nothing to contact: leave the page out of the release. */
const contactOnlyWithEmail = {
  name: 'contact-only-with-email',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      if (email || process.env.PREVIEW === '1') return;
      for (const p of ['contact/', 'vi/contact/']) await rm(new URL(p, dir), { recursive: true, force: true });
    },
  },
};

export default defineConfig({
  site: process.env.SITE || 'http://localhost:4321',
  base: process.env.BASE || '/',
  output: 'static',
  trailingSlash: 'always',
  integrations: [contactOnlyWithEmail],
  vite: { plugins: [tailwindcss()] },
  build: { assets: 'assets', format: 'directory' },
});
