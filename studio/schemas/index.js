import { defineType, defineField, defineArrayMember } from 'sanity';

// Icons the site can draw (keep in sync with src/data/icons.json in the website).
export const ICONS = ['arrow', 'bug', 'chat', 'clock', 'drop', 'feather', 'flame', 'gear', 'layers', 'leaf', 'mail', 'phone', 'pin', 'ruler', 'shield', 'sparkle', 'sun', 'texture', 'tool'];
const iconField = defineField({ name: 'icon', title: 'Icon', type: 'string', options: { list: ICONS }, initialValue: 'sparkle' });

// ---- reusable pieces -------------------------------------------------------
const imageWithAlt = (name, title, opts = {}) => defineField({
  name, title, type: 'image', options: { hotspot: true }, ...opts,
  fields: [defineField({ name: 'alt', title: 'Describe the image (for Google & screen readers)', type: 'string', validation: (r) => r.required() })],
});
const seoFields = (group = 'seo') => [
  defineField({ name: 'seoTitle', title: 'Google title', type: 'string', group, description: 'Shown as the blue link in Google. Aim for 50–65 characters and include the place, e.g. “… in Sangli”.', validation: (r) => r.max(70).warning('Long titles get cut off in Google') }),
  defineField({ name: 'seoDescription', title: 'Google description', type: 'text', rows: 3, group, description: 'The grey text under the link in Google. Aim for 140–160 characters.', validation: (r) => r.max(170).warning('Long descriptions get cut off in Google') }),
];

export const featureItem = defineType({
  name: 'featureItem', title: 'Feature', type: 'object',
  fields: [iconField, defineField({ name: 'title', type: 'string', validation: (r) => r.required() }), defineField({ name: 'text', type: 'text', rows: 2 })],
  preview: { select: { title: 'title', subtitle: 'text' } },
});
export const faqItem = defineType({
  name: 'faqItem', title: 'Question', type: 'object',
  fields: [defineField({ name: 'q', title: 'Question', type: 'string', validation: (r) => r.required() }), defineField({ name: 'a', title: 'Answer', type: 'text', rows: 3, validation: (r) => r.required() })],
  preview: { select: { title: 'q', subtitle: 'a' } },
});
export const specRow = defineType({
  name: 'specRow', title: 'Spec', type: 'object',
  fields: [defineField({ name: 'label', type: 'string', validation: (r) => r.required() }), defineField({ name: 'value', type: 'string', validation: (r) => r.required() })],
  preview: { select: { title: 'label', subtitle: 'value' } },
});

// ---- site settings (one document) -------------------------------------------
export const siteSettings = defineType({
  name: 'siteSettings', title: 'Site settings', type: 'document',
  groups: [{ name: 'contact', title: 'Contact', default: true }, { name: 'home', title: 'Home page' }, { name: 'associate', title: 'Associate (Neo Design)' }, { name: 'faq', title: 'FAQs' }, { name: 'careers', title: 'Careers' }, { name: 'photos', title: 'Page photos' }],
  fields: [
    defineField({ name: 'name', title: 'Company name', type: 'string', group: 'contact' }),
    defineField({ name: 'tagline', type: 'string', group: 'contact' }),
    defineField({ name: 'phones', title: 'Phone numbers', type: 'array', of: [{ type: 'string' }], group: 'contact', description: 'Format like +91 95119 11711. The first number is the main one.' }),
    defineField({ name: 'whatsapp', title: 'WhatsApp number (digits only, with country code)', type: 'string', group: 'contact', description: 'e.g. 919511911711', validation: (r) => r.regex(/^\d{10,15}$/, { name: 'digits only' }) }),
    defineField({ name: 'email', type: 'string', group: 'contact' }),
    defineField({ name: 'instagram', title: 'Instagram link', type: 'url', group: 'contact' }),
    defineField({ name: 'street', title: 'Street address', type: 'string', group: 'contact' }),
    defineField({ name: 'city', type: 'string', group: 'contact' }),
    defineField({ name: 'region', title: 'State', type: 'string', group: 'contact' }),
    defineField({ name: 'pin', title: 'PIN code', type: 'string', group: 'contact' }),
    defineField({ name: 'mapsUrl', title: 'Google Maps link (for “Directions” buttons)', type: 'url', group: 'contact',
      description: 'In Google Maps open the showroom, tap Share and copy the link (e.g. https://maps.app.goo.gl/…).' }),
    defineField({ name: 'mapPlace', title: 'Google Maps listing name & address (shows your business card on the map)', type: 'string', group: 'contact',
      description: 'Exactly as your listing shows in Google Maps, e.g. Square Foot Innovations, Sky View Tower, College Corner, Sangli. Used together with the coordinates below.' }),
    defineField({ name: 'mapCoords', title: 'Map pin coordinates (for the map on the contact page)', type: 'string', group: 'contact',
      description: 'In Google Maps on a computer, right-click the exact showroom spot and click the numbers at the top of the menu to copy them, then paste here, e.g. 16.8524, 74.5815',
      validation: (r) => r.regex(/^\s*-?\d{1,2}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?\s*$/, { name: 'latitude, longitude' }) }),
    defineField({ name: 'mapEmbed', title: 'Map embed code (optional, overrides the coordinates)', type: 'text', rows: 3, group: 'contact',
      description: 'In Google Maps: Share → Embed a map → Copy HTML, and paste it here.' }),
    defineField({
      name: 'openingHours', title: 'Showroom opening hours', type: 'array', group: 'contact',
      description: 'Add one row per set of days with the same hours, e.g. Mon–Sat 10:00–20:00. Leave empty to hide hours on the site.',
      of: [defineArrayMember({
        type: 'object', name: 'hoursRow',
        fields: [
          defineField({ name: 'days', type: 'array', of: [{ type: 'string' }], validation: (r) => r.required().min(1),
            options: { list: [{ title: 'Mon', value: 'Mo' }, { title: 'Tue', value: 'Tu' }, { title: 'Wed', value: 'We' }, { title: 'Thu', value: 'Th' }, { title: 'Fri', value: 'Fr' }, { title: 'Sat', value: 'Sa' }, { title: 'Sun', value: 'Su' }], layout: 'grid' } }),
          defineField({ name: 'opens', title: 'Opens (24-hour, e.g. 10:00)', type: 'string', validation: (r) => r.required().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { name: 'HH:MM' }) }),
          defineField({ name: 'closes', title: 'Closes (24-hour, e.g. 20:00)', type: 'string', validation: (r) => r.required().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { name: 'HH:MM' }) }),
        ],
        preview: { select: { days: 'days', o: 'opens', c: 'closes' }, prepare: ({ days = [], o, c }) => ({ title: `${days.join(', ')}  ${o || ''}–${c || ''}` }) },
      })],
    }),
    defineField({ name: 'hoursNote', title: 'Note under the hours (optional)', type: 'string', group: 'contact', description: 'e.g. Closed on public holidays' }),
    defineField({ name: 'googleVerification', title: 'Google Search Console verification code', type: 'string', group: 'home',
      description: 'In Search Console choose “HTML tag” and paste only the content value, e.g. abc123XYZ…' }),
    defineField({ name: 'homeSeoTitle', title: 'Home page — Google title', type: 'string', group: 'home', validation: (r) => r.max(70).warning() }),
    defineField({ name: 'homeSeoDescription', title: 'Home page — Google description', type: 'text', rows: 3, group: 'home', validation: (r) => r.max(170).warning() }),
    defineField({ name: 'heroLead', title: 'Home intro text (under the big headline)', type: 'text', rows: 3, group: 'home' }),
    defineField({
      name: 'materialEdit', title: '“Texture changes everything” materials', type: 'array', group: 'home',
      of: [defineArrayMember({
        type: 'object', name: 'material',
        fields: [defineField({ name: 'name', type: 'string' }), imageWithAlt('image', 'Photo'),
          defineField({ name: 'specs', title: 'Three details', type: 'array', of: [{ type: 'specRow' }], validation: (r) => r.max(3) })],
        preview: { select: { title: 'name', media: 'image' } },
      })],
    }),
    defineField({
      name: 'associate', title: 'Associate studio', type: 'object', group: 'associate',
      fields: [defineField({ name: 'name', type: 'string' }), defineField({ name: 'text', title: 'Short description', type: 'text', rows: 3 }), defineField({ name: 'tags', type: 'array', of: [{ type: 'string' }] })],
    }),
    defineField({ name: 'homeFaq', title: 'Home page FAQs', type: 'array', of: [{ type: 'faqItem' }], group: 'faq' }),
    defineField({ name: 'interiorsFaq', title: 'Interiors & 3D page FAQs', type: 'array', of: [{ type: 'faqItem' }], group: 'faq' }),
    defineField({ name: 'careersWhatsapp', title: 'WhatsApp number for job applications', type: 'string', group: 'careers', description: 'Leave empty to use the main WhatsApp number.' }),
    defineField({ name: 'careersEmail', title: 'Email for CVs (optional)', type: 'string', group: 'careers' }),
    defineField({
      name: 'photos', title: 'Page photos', type: 'object', group: 'photos',
      description: 'Photos used on pages that are not about a single product. Leave any empty to keep the current photo.',
      fields: [
        defineField({ name: 'heroImages', title: 'Home page — the 3 photos beside the headline', type: 'array', validation: (r) => r.max(3),
          of: [defineArrayMember({ type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', title: 'Describe the image', type: 'string' })] })] }),
        imageWithAlt('associateImage', 'Home page — Interiors & 3D section photo'),
        imageWithAlt('interiorsHero', 'Interiors & 3D page — main photo'),
        defineField({ name: 'interiorsGallery', title: 'Interiors & 3D page — mood photos (4)', type: 'array', validation: (r) => r.max(4),
          of: [defineArrayMember({ type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', title: 'Describe the image', type: 'string' })] })] }),
        imageWithAlt('aboutHero', 'About page — main photo'),
        imageWithAlt('aboutImage', 'About page — second photo'),
        imageWithAlt('careersHero', 'Careers page — main photo'),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
});

// ---- brands -------------------------------------------------------------------
export const brand = defineType({
  name: 'brand', title: 'Brand', type: 'document',
  groups: [{ name: 'main', title: 'Content', default: true }, { name: 'featured', title: 'Featured block' }, { name: 'seo', title: 'Google' }],
  fields: [
    defineField({ name: 'name', type: 'string', group: 'main', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Web address', type: 'slug', group: 'main', options: { source: 'name' }, description: 'The page will be /brands/<this>/', validation: (r) => r.required() }),
    defineField({ name: 'order', title: 'Order on the site', type: 'number', group: 'main', initialValue: 10 }),
    defineField({ name: 'tagline', type: 'string', group: 'main' }),
    imageWithAlt('logo', 'Logo (transparent PNG)', { group: 'main', validation: (r) => r.required() }),
    imageWithAlt('hero', 'Main photo', { group: 'main' }),
    defineField({ name: 'h1', title: 'Headline', type: 'string', group: 'main', description: 'e.g. “Flexibond,”' }),
    defineField({ name: 'h1Em', title: 'Headline — gold italic part', type: 'string', group: 'main', description: 'e.g. “every surface.”' }),
    defineField({ name: 'intro', type: 'text', rows: 4, group: 'main' }),
    defineField({ name: 'points', title: 'Why this brand (4 works best)', type: 'array', of: [{ type: 'featureItem' }], group: 'main' }),
    defineField({
      name: 'featured', title: 'Featured block', type: 'object', group: 'featured',
      fields: [
        defineField({ name: 'eyebrow', title: 'Small label', type: 'string' }),
        defineField({ name: 'title', type: 'string' }), defineField({ name: 'titleEm', title: 'Title — gold italic part', type: 'string' }),
        defineField({ name: 'text', type: 'text', rows: 3 }),
        defineField({ name: 'product', title: 'Links to product', type: 'reference', to: [{ type: 'product' }] }),
        defineField({ name: 'linkText', type: 'string' }),
        imageWithAlt('image', 'Photo (shown if there are no colour swatches)'),
        defineField({
          name: 'swatches', title: 'Colour swatches (optional)', type: 'array',
          of: [defineArrayMember({ type: 'object', name: 'swatch', fields: [
            defineField({ name: 'name', type: 'string' }), defineField({ name: 'from', title: 'Colour 1 (hex, e.g. #8d9196)', type: 'string' }),
            defineField({ name: 'to', title: 'Colour 2 (hex)', type: 'string' }), defineField({ name: 'darkText', title: 'Use dark text (for light colours)', type: 'boolean' })] })],
        }),
      ],
    }),
    ...seoFields(),
  ],
  orderings: [{ title: 'Site order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name', subtitle: 'tagline', media: 'logo' } },
});

// ---- products -----------------------------------------------------------------
export const product = defineType({
  name: 'product', title: 'Product', type: 'document',
  groups: [{ name: 'main', title: 'Content', default: true }, { name: 'details', title: 'Specs & FAQs' }, { name: 'media', title: 'Photos' }, { name: 'seo', title: 'Google' }],
  fields: [
    defineField({ name: 'name', type: 'string', group: 'main', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Web address', type: 'slug', group: 'main', options: { source: 'name' }, description: 'The page will be /products/<this>/', validation: (r) => r.required() }),
    defineField({ name: 'nav', title: 'Short name for menus', type: 'string', group: 'main' }),
    defineField({ name: 'brand', type: 'reference', to: [{ type: 'brand' }], group: 'main', validation: (r) => r.required() }),
    defineField({ name: 'order', title: 'Order on the site', type: 'number', group: 'main', initialValue: 10 }),
    defineField({ name: 'short', title: 'One-line summary (on cards)', type: 'string', group: 'main' }),
    defineField({ name: 'kicker', title: 'Small label above headline', type: 'string', group: 'main' }),
    defineField({ name: 'h1', title: 'Headline', type: 'string', group: 'main' }),
    defineField({ name: 'h1Em', title: 'Headline — gold italic part', type: 'string', group: 'main' }),
    defineField({ name: 'intro', type: 'text', rows: 4, group: 'main' }),
    defineField({ name: 'tags', title: 'Where it is used (for the filters)', type: 'array', of: [{ type: 'string' }], group: 'main',
      options: { list: [{ title: 'Exterior', value: 'exterior' }, { title: 'Interior', value: 'interior' }, { title: 'Wet areas', value: 'wet' }, { title: 'Commercial', value: 'commercial' }], layout: 'grid' } }),
    imageWithAlt('hero', 'Main photo', { group: 'media', validation: (r) => r.required() }),
    defineField({ name: 'gallery', title: 'Gallery (3 photos works best)', type: 'array', group: 'media',
      of: [defineArrayMember({ type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', title: 'Describe the image', type: 'string' })] })] }),
    defineField({ name: 'features', title: 'Features (4 works best)', type: 'array', of: [{ type: 'featureItem' }], group: 'details' }),
    defineField({ name: 'specs', title: 'Specifications', type: 'array', of: [{ type: 'specRow' }], group: 'details' }),
    defineField({ name: 'specNote', title: 'Note under the specs', type: 'string', group: 'details' }),
    defineField({ name: 'apps', title: 'Ideal for', type: 'array', of: [{ type: 'string' }], group: 'details' }),
    defineField({ name: 'faq', title: 'FAQs', type: 'array', of: [{ type: 'faqItem' }], group: 'details' }),
    ...seoFields(),
  ],
  orderings: [{ title: 'Site order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name', subtitle: 'brand.name', media: 'hero' } },
});

// ---- space finder -------------------------------------------------------------
export const space = defineType({
  name: 'space', title: 'Space (home page finder)', type: 'document',
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'order', type: 'number', initialValue: 10 }),
    iconField,
    imageWithAlt('image', 'Photo'),
    defineField({ name: 'note', title: 'Caption on the photo', type: 'string' }),
    defineField({ name: 'items', title: 'Recommended products', type: 'array', of: [defineArrayMember({
      type: 'object', name: 'rec', fields: [defineField({ name: 'product', type: 'reference', to: [{ type: 'product' }] }), defineField({ name: 'why', title: 'Why it fits', type: 'string' })],
      preview: { select: { title: 'product.name', subtitle: 'why', media: 'product.hero' } },
    })] }),
  ],
  orderings: [{ title: 'Site order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name', subtitle: 'note', media: 'image' } },
});

// ---- careers ------------------------------------------------------------------
export const job = defineType({
  name: 'job', title: 'Job opening', type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Job title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Link name', type: 'slug', options: { source: 'title' }, validation: (r) => r.required() }),
    defineField({ name: 'active', title: 'Show on the website', type: 'boolean', initialValue: true }),
    defineField({ name: 'team', type: 'string', options: { list: [{ title: 'Square Foot Innovations', value: '' }, { title: 'Neo Design · Associate', value: 'Neo Design · Associate' }] }, initialValue: '' }),
    defineField({ name: 'department', type: 'string', description: 'e.g. Sales, Operations, Marketing, Interiors & 3D' }),
    defineField({ name: 'type', title: 'Job type', type: 'string', options: { list: [{ title: 'Full-time', value: 'FULL_TIME' }, { title: 'Part-time', value: 'PART_TIME' }, { title: 'Internship', value: 'INTERN' }, { title: 'Contract', value: 'CONTRACTOR' }] }, initialValue: 'FULL_TIME' }),
    defineField({ name: 'location', type: 'string', initialValue: 'Sangli, Maharashtra' }),
    defineField({ name: 'experience', type: 'string', description: 'e.g. 1–3 years' }),
    defineField({ name: 'salary', title: 'Salary (optional, shown on the site)', type: 'string' }),
    defineField({ name: 'posted', title: 'Posted on', type: 'date', initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required() }),
    defineField({ name: 'validThrough', title: 'Apply by (the role hides after this date)', type: 'date' }),
    defineField({ name: 'summary', type: 'text', rows: 3, validation: (r) => r.required() }),
    defineField({ name: 'responsibilities', title: 'What you will do', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'requirements', title: 'What we are looking for', type: 'array', of: [{ type: 'string' }] }),
  ],
  orderings: [{ title: 'Newest first', name: 'posted', by: [{ field: 'posted', direction: 'desc' }] }],
  preview: { select: { title: 'title', team: 'team', dept: 'department', active: 'active' },
    prepare: ({ title, team, dept, active }) => ({ title, subtitle: `${active === false ? 'Hidden · ' : ''}${team || dept || ''}` }) },
});
export const teamUpdate = defineType({
  name: 'teamUpdate', title: 'Team update', type: 'document',
  fields: [
    defineField({ name: 'date', type: 'date', initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required() }),
    defineField({ name: 'tag', type: 'string', options: { list: ['Hiring', 'News', 'Team', 'Event', 'Associate'] }, initialValue: 'News' }),
    defineField({ name: 'title', title: 'Headline', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'text', type: 'text', rows: 3, validation: (r) => r.required() }),
    defineField({ name: 'link', title: 'Link (optional, e.g. /interiors/)', type: 'string' }),
  ],
  orderings: [{ title: 'Newest first', name: 'date', by: [{ field: 'date', direction: 'desc' }] }],
  preview: { select: { title: 'title', subtitle: 'date' } },
});

export const schemaTypes = [featureItem, faqItem, specRow, siteSettings, brand, product, space, job, teamUpdate];
