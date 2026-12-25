import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './schemas/index.js';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'REPLACE_WITH_PROJECT_ID';
const dataset = process.env.SANITY_STUDIO_DATASET || 'production';
const SINGLETONS = new Set(['siteSettings']);

const structure = (S) =>
  S.list().title('Square Foot Innovations').items([
    S.listItem().title('Site settings').id('siteSettings').child(S.document().schemaType('siteSettings').documentId('siteSettings')),
    S.divider(),
    S.documentTypeListItem('brand').title('Brands'),
    S.documentTypeListItem('product').title('Products'),
    S.documentTypeListItem('space').title('Space finder (home page)'),
    S.divider(),
    S.documentTypeListItem('job').title('Job openings'),
    S.documentTypeListItem('teamUpdate').title('Team updates'),
  ]);

export default defineConfig({
  name: 'sqft',
  title: 'sqft — website admin',
  projectId,
  dataset,
  plugins: [structureTool({ structure }), visionTool()],
  schema: {
    types: schemaTypes,
    // "Site settings" is a single document: hide it from "create new".
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.has(schemaType)),
  },
  document: {
    actions: (input, { schemaType }) =>
      SINGLETONS.has(schemaType) ? input.filter(({ action }) => ['publish', 'discardChanges', 'restore'].includes(action)) : input,
  },
});
