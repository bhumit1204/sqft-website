import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    // Sanity project ID (sanity.io/manage → sqft). Can be overridden with SANITY_STUDIO_PROJECT_ID.
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'wf9i5jp0',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // The admin panel will live at https://<studioHost>.sanity.studio
  studioHost: 'sqft',
});
