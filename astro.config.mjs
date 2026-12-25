import { defineConfig } from 'astro/config';

// The public address of the site, used for canonical URLs, Open Graph tags and the sitemap.
// Set SITE_URL in Vercel → Settings → Environment Variables when the real domain is ready.
const site = process.env.SITE_URL || 'https://www.sqftinnovations.com';

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  compressHTML: true,
});
