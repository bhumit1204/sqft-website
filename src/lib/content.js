// Content layer: reads everything from Sanity when SANITY_PROJECT_ID is set,
// otherwise from src/data/seed.json (the same content, so the site always builds).
import seed from '../data/seed.json';

const projectId = process.env.SANITY_PROJECT_ID || process.env.SANITY_STUDIO_PROJECT_ID || import.meta.env.SANITY_PROJECT_ID;
const dataset = (process.env.SANITY_DATASET || import.meta.env.SANITY_DATASET || 'production').trim();

const IMG = `{alt, "src": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height}`;
const QUERY = `{
  "settings": *[_type == "siteSettings"][0]{
    siteUrl, name, tagline, homeSeoTitle, homeSeoDescription, openingHours, hoursNote, googleVerification, mapPlace, mapCoords, mapEmbed, street, city, region, pin, phones, whatsapp, email, instagram, mapsUrl, heroLead,
    associate, homeFaq, interiorsFaq,
    "materialEdit": materialEdit[]{name, specs, "image": image${IMG}},
    careersWhatsapp, careersEmail,
    "photos": photos{"heroImages": heroImages[]${IMG}, "associateImage": associateImage${IMG}, "interiorsHero": interiorsHero${IMG},
      "interiorsGallery": interiorsGallery[]${IMG}, "aboutHero": aboutHero${IMG}, "aboutImage": aboutImage${IMG}, "careersHero": careersHero${IMG}}
  },
  "brands": *[_type == "brand"] | order(order asc){
    "slug": slug.current, order, name, tagline, seoTitle, seoDescription, h1, h1Em, intro,
    "logo": logo${IMG}, "hero": hero${IMG}, points,
    "featured": featured{eyebrow, title, titleEm, text, linkText, swatches, "product": product->slug.current, "image": image${IMG}}
  },
  "products": *[_type == "product"] | order(order asc){
    "slug": slug.current, order, nav, name, short, seoTitle, seoDescription, kicker, h1, h1Em, intro,
    "brand": brand->slug.current, tags, "hero": hero${IMG}, "gallery": gallery[]${IMG},
    features, specs, specNote, apps, faq
  },
  "spaces": *[_type == "space"] | order(order asc){
    order, name, icon, note, "image": image${IMG}, "items": items[]{why, "product": product->slug.current}
  },
  "jobs": *[_type == "job"] | order(posted desc){
    "id": slug.current, title, team, department, type, location, experience, salary, posted, validThrough,
    summary, responsibilities, requirements, active
  },
  "updates": *[_type == "teamUpdate"] | order(date desc){date, tag, title, text, link}
}`;

// Sanity images are served from its CDN, resized and converted to WebP automatically.
function sizeImg(img, width = 1200) {
  if (!img || !img.src) return img;
  if (/^https?:/.test(img.src)) return { ...img, src: `${img.src}?w=${width}&auto=format&q=80` };
  return img;
}

function normalize(c) {
  const s = c.settings || {};
  const settings = {
    ...seed.settings, ...Object.fromEntries(Object.entries(s).filter(([, v]) => v != null && v !== '')),
    materialEdit: (s.materialEdit || seed.settings.materialEdit).map((m) => ({ ...m, image: sizeImg(m.image, 1100) })),
  };
  // The old address-search link only guessed the location: use the real Maps link instead.
  if (!settings.mapsUrl || /maps\/search\/\?api=1&query=Skyview/.test(settings.mapsUrl)) settings.mapsUrl = seed.settings.mapsUrl;
  // page photos: each one falls back to the seed photo if it was left empty
  const ph = s.photos || {}, sp = seed.settings.photos;
  const pickArr = (a, b) => (a && a.filter((x) => x && x.src).length ? a.filter((x) => x && x.src) : b).map((x) => sizeImg(x, 1100));
  const pick1 = (a, b) => sizeImg(a && a.src ? a : b, 1200);
  settings.photos = {
    heroImages: pickArr(ph.heroImages, sp.heroImages), associateImage: pick1(ph.associateImage, sp.associateImage),
    interiorsHero: pick1(ph.interiorsHero, sp.interiorsHero), interiorsGallery: pickArr(ph.interiorsGallery, sp.interiorsGallery),
    aboutHero: pick1(ph.aboutHero, sp.aboutHero), aboutImage: pick1(ph.aboutImage, sp.aboutImage), careersHero: pick1(ph.careersHero, sp.careersHero),
  };
  const careers = {
    whatsapp: s.careersWhatsapp || settings.whatsapp,
    applyEmail: s.careersEmail || '',
  };
  return {
    settings,
    careers,
    brands: (c.brands || []).map((b) => ({ ...b, logo: sizeImg(b.logo, 600), hero: sizeImg(b.hero),
      featured: b.featured ? { ...b.featured, image: sizeImg(b.featured.image), swatches: b.featured.swatches || [] } : null,
      points: b.points || [] })),
    products: (c.products || []).map((p) => ({ ...p, tags: p.tags || [], hero: sizeImg(p.hero),
      gallery: (p.gallery || []).map((g) => sizeImg(g, 1000)), features: p.features || [], specs: p.specs || [],
      apps: p.apps || [], faq: p.faq || [] })),
    spaces: (c.spaces || []).map((sp) => ({ ...sp, image: sizeImg(sp.image, 1000), items: (sp.items || []).filter((i) => i.product) })),
    jobs: c.jobs || [],
    updates: c.updates || [],
  };
}

let cache;
export async function getContent() {
  if (cache) return cache;
  if (process.env.CONTENT_JSON) {
    const fs = await import('node:fs');
    cache = normalize(JSON.parse(fs.readFileSync(process.env.CONTENT_JSON, 'utf8')));
    console.log(`[content] loaded from ${process.env.CONTENT_JSON}`);
  } else if (projectId) {
    const { createClient } = await import('@sanity/client');
    const client = createClient({ projectId, dataset, apiVersion: '2024-10-01', useCdn: false });
    const res = await client.fetch(QUERY);
    if (!res || !res.products || res.products.length === 0 || !res.settings) {
      console.warn(`[content] Sanity project ${projectId}/${dataset} has no content yet — using src/data/seed.json. Load the starter content first.`);
      cache = normalize({ ...seed, settings: { ...seed.settings, careersWhatsapp: seed.careers.whatsapp, careersEmail: seed.careers.applyEmail } });
    } else {
      cache = normalize(res);
      console.log(`[content] loaded from Sanity project ${projectId}/${dataset}`);
    }
  } else {
    cache = normalize({ ...seed, settings: { ...seed.settings, careersWhatsapp: seed.careers.whatsapp, careersEmail: seed.careers.applyEmail } });
    console.log('[content] SANITY_PROJECT_ID not set — using src/data/seed.json');
  }
  return cache;
}
