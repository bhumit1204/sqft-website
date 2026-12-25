// Builds seed/seed.tar.gz from the website's src/data/seed.json + public/assets/img,
// in the format `sanity dataset import` expects (data.ndjson + images/).
// Run from the studio folder:  node seed/make-seed.mjs
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../..');
const seed = JSON.parse(fs.readFileSync(path.join(site, 'src/data/seed.json'), 'utf8'));
const work = path.join(here, 'build');
fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(path.join(work, 'images'), { recursive: true });

const key = () => randomUUID().replace(/-/g, '').slice(0, 12);
const keyed = (arr = [], type) => arr.map((x) => ({ _key: key(), ...(type ? { _type: type } : {}), ...x }));
const copied = new Set();
function image(img) {
  if (!img || !img.src) return undefined;
  const file = path.basename(img.src);
  if (!copied.has(file)) { fs.copyFileSync(path.join(site, 'public', img.src), path.join(work, 'images', file)); copied.add(file); }
  return { _type: 'image', _sanityAsset: `image@file://./images/${file}`, alt: img.alt || '' };
}
const ref = (id) => ({ _type: 'reference', _ref: id });
const docs = [];
const s = seed.settings;

docs.push({
  _id: 'siteSettings', _type: 'siteSettings',
  name: s.name, tagline: s.tagline, phones: s.phones, whatsapp: s.whatsapp, email: s.email || undefined, instagram: s.instagram || undefined,
  street: s.street, city: s.city, region: s.region, pin: s.pin, mapsUrl: s.mapsUrl,
  homeSeoTitle: s.homeSeoTitle, homeSeoDescription: s.homeSeoDescription, heroLead: s.heroLead,
  materialEdit: s.materialEdit.map((m) => ({ _key: key(), _type: 'material', name: m.name, image: image(m.image), specs: keyed(m.specs, 'specRow') })),
  associate: s.associate,
  homeFaq: keyed(s.homeFaq, 'faqItem'), interiorsFaq: keyed(s.interiorsFaq, 'faqItem'),
  careersWhatsapp: seed.careers.whatsapp || undefined, careersEmail: seed.careers.applyEmail || undefined,
  photos: (() => { const p = s.photos; const arr = (a) => a.map((g) => ({ _key: key(), ...image(g) }));
    return { heroImages: arr(p.heroImages), associateImage: image(p.associateImage), interiorsHero: image(p.interiorsHero), interiorsGallery: arr(p.interiorsGallery),
      aboutHero: image(p.aboutHero), aboutImage: image(p.aboutImage), careersHero: image(p.careersHero) }; })(),
});
for (const b of seed.brands) {
  docs.push({
    _id: `brand-${b.slug}`, _type: 'brand', name: b.name, slug: { _type: 'slug', current: b.slug }, order: b.order, tagline: b.tagline,
    logo: image(b.logo), hero: image(b.hero), h1: b.h1, h1Em: b.h1Em, intro: b.intro, points: keyed(b.points, 'featureItem'),
    featured: b.featured && {
      eyebrow: b.featured.eyebrow, title: b.featured.title, titleEm: b.featured.titleEm, text: b.featured.text, linkText: b.featured.linkText,
      product: b.featured.product ? ref(`product-${b.featured.product}`) : undefined, image: image(b.featured.image),
      swatches: keyed(b.featured.swatches, 'swatch'),
    },
    seoTitle: b.seoTitle, seoDescription: b.seoDescription,
  });
}
for (const p of seed.products) {
  docs.push({
    _id: `product-${p.slug}`, _type: 'product', name: p.name, slug: { _type: 'slug', current: p.slug }, nav: p.nav, brand: ref(`brand-${p.brand}`),
    order: p.order, short: p.short, kicker: p.kicker, h1: p.h1, h1Em: p.h1Em, intro: p.intro, tags: p.tags,
    hero: image(p.hero), gallery: p.gallery.map((g) => ({ _key: key(), ...image(g) })),
    features: keyed(p.features, 'featureItem'), specs: keyed(p.specs, 'specRow'), specNote: p.specNote, apps: p.apps, faq: keyed(p.faq, 'faqItem'),
    seoTitle: p.seoTitle, seoDescription: p.seoDescription,
  });
}
seed.spaces.forEach((sp, i) => docs.push({
  _id: `space-${i + 1}`, _type: 'space', name: sp.name, order: sp.order, icon: sp.icon, image: image(sp.image), note: sp.note,
  items: sp.items.map((it) => ({ _key: key(), _type: 'rec', product: ref(`product-${it.product}`), why: it.why })),
}));
for (const j of seed.jobs) {
  docs.push({
    _id: `job-${j.id}`, _type: 'job', title: j.title, slug: { _type: 'slug', current: j.id }, active: j.active !== false, team: j.team || '',
    department: j.department, type: j.type, location: j.location, experience: j.experience, salary: j.salary || undefined,
    posted: j.posted, validThrough: j.validThrough || undefined, summary: j.summary, responsibilities: j.responsibilities, requirements: j.requirements,
  });
}
seed.updates.forEach((u, i) => docs.push({ _id: `update-${i + 1}`, _type: 'teamUpdate', date: u.date, tag: u.tag, title: u.title, text: u.text, link: u.link || undefined }));

const clean = (o) => JSON.parse(JSON.stringify(o)); // drops undefined
fs.writeFileSync(path.join(work, 'data.ndjson'), docs.map((d) => JSON.stringify(clean(d))).join('\n') + '\n');
const out = path.join(here, 'seed.tar.gz');
const r = spawnSync('tar', ['-czf', out, '-C', work, 'data.ndjson', 'images'], { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status || 1);
fs.rmSync(work, { recursive: true, force: true });
console.log(`seed/seed.tar.gz: ${docs.length} documents, ${copied.size} images`);
