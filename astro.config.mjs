import { defineConfig } from 'astro/config';

// The public address of the site, used for canonical URLs, Open Graph tags and the sitemap.
// Order: SITE_URL (set it in Vercel when the real domain is live) → Vercel's production domain
// (switches to your custom domain automatically once it is the production domain) → localhost.
const site = process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  || 'http://localhost:4321';

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  compressHTML: true,
});
