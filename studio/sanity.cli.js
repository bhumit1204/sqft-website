import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    // Paste your Sanity project ID here (sanity.io/manage → your project), or set SANITY_STUDIO_PROJECT_ID.
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'REPLACE_WITH_PROJECT_ID',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // The admin panel will live at https://<studioHost>.sanity.studio
  studioHost: 'sqft',
});
