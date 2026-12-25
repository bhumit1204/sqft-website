# Square Foot Innovations — website + admin panel

The portfolio website for **Square Foot Innovations (sqft)**, Sangli. sqft is the channel partner for Flexibond and Seron Granito, with interiors and 3D through its associate, Neo Design.

- **Website:** [Astro](https://astro.build). Every page is built ahead of time as plain HTML, so it's fast and Google sees full pages.
- **Admin panel:** [Sanity](https://www.sanity.io). The client edits brands, products, photos, jobs and settings at **https://sqft.sanity.studio**, and every **Publish** rebuilds the site on Vercel in about a minute.

```
src/            website pages and layout (Astro)
  data/seed.json  starter content: the site uses it until Sanity is connected
public/assets/  styles, scripts, logos, photos
studio/         the admin panel (Sanity Studio): schemas, config, starter-content package
.github/        GitHub Action that deploys the admin panel
```

Until `SANITY_PROJECT_ID` is set, the site builds from `src/data/seed.json`, so it always works.

---

## Connect the admin panel (one time, about 15 minutes)

### 1. Create the Sanity project
1. Sign up at **sanity.io** (Google login works) and open **sanity.io/manage**.
2. Click **Create new project**. Name it `sqft` and choose the **Free** plan.
3. When asked for a dataset, use **production** with **Public** visibility. The website reads published content without a password; drafts stay private.
4. Copy the **Project ID** (8 characters, e.g. `a1b2c3d4`).

### 2. Allow the website and the admin panel to talk to Sanity
On sanity.io/manage, open your project → **API**:
- **Tokens → Add API token:** name it `github-deploy`, permission **Editor**, then copy the token.
- **CORS origins:** you don't need to add anything. Deploying the studio adds its own address.

### 3. Deploy the admin panel and load the content (from GitHub, no terminal)
1. In GitHub, open this repository → **Settings → Secrets and variables → Actions**.
   - **Variables** tab → **New repository variable**: `SANITY_STUDIO_PROJECT_ID` = your Project ID.
   - **Secrets** tab → **New repository secret**: `SANITY_AUTH_TOKEN` = the token from step 2.
2. Go to **Actions → Admin panel (Sanity Studio) → Run workflow**. Tick **Load the starter content**, then click **Run**.
3. When the run turns green (2–3 minutes), the admin panel is live at **https://sqft.sanity.studio** with all current content and photos loaded.

<details><summary>Prefer the terminal instead?</summary>

```
cd studio
npm install
npx sanity login
SANITY_STUDIO_PROJECT_ID=<id> npm run import-seed
SANITY_STUDIO_PROJECT_ID=<id> npx sanity deploy
```
</details>

### 4. Point the website at Sanity (Vercel)
1. In Vercel, open **sqft-website → Settings → Environment Variables** and add:
   - `SANITY_PROJECT_ID` = your Project ID
   - `SANITY_DATASET` = `production`
2. Go to **Deployments**, click **⋯** on the latest one → **Redeploy**. The build log should say `loaded from Sanity project …`.

### 5. Make Publish update the website automatically
1. In Vercel: **Settings → Git → Deploy Hooks**. Create a hook named `sanity` on branch `main` and copy the URL.
2. On sanity.io/manage → **API → Webhooks → Create webhook**:
   - **URL:** the Vercel deploy hook
   - **Dataset:** production
   - **Trigger on:** Create, Update, Delete
   - **HTTP method:** POST
   - Save it.

Now every **Publish** in the admin panel rebuilds the site, and changes are live in about a minute.

### 6. Invite the client
On sanity.io/manage → **Members → Invite**, enter their email and give them the **Editor** role. They sign in at sqft.sanity.studio.

---

## What can be edited in the admin panel
| Section | What's in it |
|---|---|
| **Site settings** | Phone numbers, WhatsApp, address, map link, email, Instagram · home headline text and Google title · “Texture changes everything” materials · Neo Design card · FAQs · careers contact · **Page photos** (home, interiors, about, careers) |
| **Brands** | Logo, photo, headline, intro, “why” points, featured block (colour swatches or photo), Google title and description. A new brand gets its own page at `/brands/<name>/` |
| **Products** | Name, brand, menu name, summary, headline, intro, filter tags, main photo and gallery, features, specs, “ideal for”, FAQs, Google title and description. A new product gets its own page, appears in the menus and the sitemap |
| **Space finder** | The “What are you building?” spaces on the home page and which products each one recommends |
| **Job openings** | Title, team (sqft or Neo Design · Associate), type, experience, dates, details. A job hides itself after its “Apply by” date, and appears in Google for Jobs |
| **Team updates** | News cards on the careers page |

Photos uploaded in the admin panel are resized and converted to WebP automatically by Sanity's image CDN.

## Developing locally
```
npm install
npm run dev          # http://localhost:4321  (uses seed.json unless .env has SANITY_PROJECT_ID)
npm run build        # builds dist/
cd studio && npm install && SANITY_STUDIO_PROJECT_ID=<id> npm run dev   # admin panel on http://localhost:3333
```
If you change `src/data/seed.json`, regenerate the starter-content package with `cd studio && node seed/make-seed.mjs`.

## Before going live
- Set `SITE_URL` in Vercel to the real domain (used for canonical links, Open Graph and the sitemap), then add the domain under Vercel → Domains.
- In the admin panel: add the email and Instagram link, and replace or hide the **sample jobs**.
- Submit `/sitemap.xml` in Google Search Console, and set up a Google Business Profile with the same name, address and phone.
