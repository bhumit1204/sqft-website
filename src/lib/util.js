import ICONS from '../data/icons.json';

export const ic = (name, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${ICONS[name] || ICONS.sparkle}</svg>`;
export const ARROW = ic('arrow');
export const WA_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.1a12.7 12.7 0 006.1 1.6c7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-2 0-3.9-.6-5.5-1.6l-.4-.2-4.1 1.2 1.2-4-.3-.4a10.4 10.4 0 01-1.6-5.6C5.3 9.9 10.1 5.3 16 5.3S26.6 10 26.6 15.8 21.8 26.2 16 26.2zm5.8-7.8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.6 8.6 0 01-4.3-3.7c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 00-.9.4 3.6 3.6 0 00-1.1 2.7 6.4 6.4 0 001.3 3.3 14.4 14.4 0 005.6 4.9c2 .9 2.9.9 3.9.8.6-.1 1.9-.8 2.2-1.5s.3-1.4.2-1.5-.3-.2-.6-.4z"/></svg>';

export const tel = (p) => 'tel:' + String(p).replace(/\s/g, '');
export const wa = (num, msg = '') => `https://wa.me/${num}` + (msg ? `?text=${encodeURIComponent(msg)}` : '');
export const productUrl = (slug) => `/products/${slug}/`;
export const brandUrl = (slug) => `/brands/${slug}/`;
export const firstSentence = (t) => (String(t || '').split('. ')[0] || '').replace(/\.$/, '') + '.';
export const TYPES = { FULL_TIME: 'Full-time', PART_TIME: 'Part-time', INTERN: 'Internship', CONTRACTOR: 'Contract', TEMPORARY: 'Temporary' };
export const fmtDate = (iso) => {
  try { return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return iso; }
};

export function orgLd(c, site) {
  const s = c.settings;
  const d = {
    '@context': 'https://schema.org', '@type': 'HardwareStore', '@id': site + '/#business', name: s.name, alternateName: 'sqft innovations',
    slogan: s.tagline,
    description: `Channel partner for ${c.brands.map((b) => b.name).join(' and ')} in ${s.city}, ${s.region} — ${c.products.map((p) => p.name).join(', ')}.`,
    url: site + '/', logo: site + '/assets/img/logo-sqft-full.png', image: site + '/assets/img/og-cover.jpg',
    telephone: (s.phones[0] || '').replace(/\s/g, ''),
    address: { '@type': 'PostalAddress', streetAddress: s.street, addressLocality: s.city, addressRegion: s.region, postalCode: s.pin, addressCountry: 'IN' },
    areaServed: ['Sangli', 'Miraj', 'Kupwad'].map((n) => ({ '@type': 'City', name: n })), hasMap: s.mapsUrl,
    contactPoint: s.phones.map((p) => ({ '@type': 'ContactPoint', telephone: p.replace(/\s/g, ''), contactType: 'sales', areaServed: 'IN', availableLanguage: ['en', 'hi', 'mr'] })),
    brand: c.brands.map((b) => ({ '@type': 'Brand', name: b.name })),
    makesOffer: c.products.map((p) => ({ '@type': 'Offer', itemOffered: { '@type': 'Product', name: p.name, url: site + productUrl(p.slug) } })),
  };
  const oh = hoursLd(s.openingHours); if (oh.length) d.openingHoursSpecification = oh;
  const m = String(s.mapCoords || '').match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
  if (m) d.geo = { '@type': 'GeoCoordinates', latitude: Number(m[1]), longitude: Number(m[2]) };
  if (s.email) d.email = s.email;
  if (s.instagram) d.sameAs = [s.instagram];
  return d;
}
export const crumbsLd = (items, site) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: site + u })) });
export const faqLd = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

// Opening hours: [{days:['Mo','Tu'], opens:'10:00', closes:'20:00'}] → display rows and schema.org spec
const DAY = { Mo: ['Monday', 'Mon'], Tu: ['Tuesday', 'Tue'], We: ['Wednesday', 'Wed'], Th: ['Thursday', 'Thu'], Fr: ['Friday', 'Fri'], Sa: ['Saturday', 'Sat'], Su: ['Sunday', 'Sun'] };
const ORDER = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const t12 = (t) => { const [h, m] = String(t).split(':').map(Number); const ap = h >= 12 ? 'pm' : 'am'; const hh = h % 12 || 12; return m ? `${hh}:${String(m).padStart(2, '0')} ${ap}` : `${hh} ${ap}`; };
function dayRange(days) {
  const idx = [...new Set(days)].filter((d) => DAY[d]).map((d) => ORDER.indexOf(d)).sort((a, b) => a - b);
  const runs = []; for (const i of idx) { const r = runs[runs.length - 1]; if (r && i === r[1] + 1) r[1] = i; else runs.push([i, i]); }
  return runs.map(([a, b]) => (a === b ? DAY[ORDER[a]][1] : `${DAY[ORDER[a]][1]}–${DAY[ORDER[b]][1]}`)).join(', ');
}
export const hoursRows = (rows = []) => (rows || []).filter((r) => r && r.days?.length && r.opens && r.closes)
  .map((r) => ({ days: dayRange(r.days), time: `${t12(r.opens)} – ${t12(r.closes)}` }));
export const hoursLd = (rows = []) => (rows || []).filter((r) => r && r.days?.length && r.opens && r.closes)
  .map((r) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: r.days.filter((d) => DAY[d]).map((d) => DAY[d][0]), opens: r.opens, closes: r.closes }));
