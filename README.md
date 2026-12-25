# Square Foot Innovations — website

The portfolio website for **Square Foot Innovations (sqft)**, Sangli. sqft is the channel partner for Flexibond and Seron Granito, with interiors and 3D through its associate, Neo Design.

It's a static site: plain HTML, CSS and JavaScript. There's no framework and no server code, and the pages load fast.

```
site/       ← the website itself. This is the folder that gets published
build/      ← Python scripts that generate site/ from the content
vercel.json ← Vercel settings: publish site/, with clean URLs
netlify.toml← Netlify settings: publish site/
```

## Deploy on Vercel (one time)
1. On vercel.com, go to **Add New → Project** and import `bhumit1204/sqft-website`.
2. Leave the settings as they are and click **Deploy**. `vercel.json` already tells Vercel to publish `site/` with no build step.
3. From then on, every push to `main` updates the live site automatically within a minute.

## Making changes

### Quick text or image fixes
Edit the file directly under `site/`, for example `site/products/louvers/index.html`, then commit. You can do this on github.com with the pencil icon.

The next full rebuild overwrites manual edits to the HTML. For anything that should last, edit the content files below.

### Content changes (recommended)
| What | Where |
|---|---|
| Product text, specs, FAQs, photos | `build/content.py` |
| Brands, space finder, page layouts, phone numbers, address, domain | `build/build.py`, starting with the `C = {...}` settings |
| Styles and colours | `site/assets/css/style.css` |
| Animations and interactions | `site/assets/js/main.js` |
| Images | `site/assets/img/`. Use WebP, about 1000 px wide |

Then rebuild the site:
```
pip install pillow
python3 build/build.py
```
Commit the changed files in `site/` together with your edits.

### Careers: jobs and team updates
- Edit `site/data/careers.json` directly, or
- open `/careers/admin.html` on the live site, make the changes, click **Download careers.json**, then upload that file to `site/data/careers.json` on GitHub and commit.

A job hides itself after its `validThrough` date. To show it as a Neo Design role, set `"team": "Neo Design · Associate"`.

### Preview copy (claude.ai)
`python3 build/preview.py` writes `preview/`: a copy with relative paths that also works inside preview windows. It's ignored by git.

## Before going live
- Replace `https://www.sqftinnovations.com` in `build/build.py` (`C['site']`) with the real domain, then rebuild.
- Add the business email and Instagram link in `C`.
- The jobs in `site/data/careers.json` are **samples**. Replace them or set them to `"active": false`.
- Add the domain in Vercel, then submit `/sitemap.xml` in Google Search Console.
- Set up a Google Business Profile and collect reviews. This matters most for ranking in "… in Sangli" searches.
