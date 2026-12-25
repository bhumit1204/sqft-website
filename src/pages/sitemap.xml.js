import { getContent } from '../lib/content.js';
import { productUrl, brandUrl } from '../lib/util.js';
export async function GET({ site }) {
  const c = await getContent();
  const base = String(site).replace(/\/$/, '');
  const today = new Date().toISOString().slice(0, 10);
  const urls = ['/', '/products/', ...c.products.map((p) => productUrl(p.slug)), '/brands/', ...c.brands.map((b) => brandUrl(b.slug)), '/interiors/', '/about/', '/careers/', '/contact/'];
  const pri = { '/': '1.0', '/products/': '0.9', '/careers/': '0.7' };
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${base}${u}</loc><lastmod>${today}</lastmod><priority>${pri[u] || '0.8'}</priority></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
