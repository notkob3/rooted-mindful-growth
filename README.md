# Rooted — Small Wins. Real Growth.

A gentle daily-reflection website. Write down everyday achievements and watch an illustrated plant grow through five stages: Seed → Sprout → Growing → Thriving → Blooming.

## Run it

Live at **https://rooted-mindful-growth.vercel.app** (deployed by Vercel from `site/` on every push to `main`).

No install or build step to run it locally. Either:

- open `site/index.html` in a browser, or
- run the tiny local server and visit http://localhost:5480

```bash
node dev-server.js
```

## What's in the site

| Page | File | What it does |
|---|---|---|
| Landing | `site/index.html` | Hero, How It Works, Features, About |
| Onboarding | `site/app.html` | "Meet your plant": name yourself and your plant |
| Home | `site/app.html#/home` | Plant, win entry, today's wins, week strip, mood check-in |
| Growth Journal | `#/journal` | Monthly calendar with leaf markers; edit and delete wins |
| My Garden | `#/garden` | Bloomed plants plus your current plant, with details |
| Profile | `#/profile` | Name, plant, motion setting, export and delete data |

### Code map

- `site/js/art.js`: **all illustrations** (plant stages, scenery, icons, mood faces). Plant parts use named groups (`pot`, `stem`, `leaf-top-left`, `flower`, `face`…) so they can be swapped for hand-drawn SVGs later.
- `site/js/app.js`: storage, growth rules, router, onboarding, Home dashboard.
- `site/js/views.js`: Journal, Garden, Profile.
- `site/css/base.css`: design tokens and shared components. `landing.css` and `app.css` are page-specific.

### Growth rules

- A plant grows by the number of **different days** with at least one win: 1 → Sprout, 3 → Growing, 6 → Thriving, 10 → Blooming. Logging many wins in a day doesn't speed it up.
- Missed days and breaks never shrink or reset a plant. Deleting wins can move a growing plant back a stage (the delete dialog says so first). Plants already moved to the garden keep their bloom.
- A bloomed plant can move to My Garden, and a new seed is planted.

### Plant types and unlocks

Plant art is copied into `site/assets/plants/<id>/stage_1-5.svg`. Flower, Monstera, Cactus and Sunflower come from `08_Refined_Assets`; Succulent, Lavender Bush, Berry Bush, Peach Tree and Apple Tree come from `09_Exact_Style_SVGs`. The logo (light and dark versions) is in `site/assets/logo/`.

| Plant | Available |
|---|---|
| Classic Sprout (hand-coded, animated), Flower, Succulent, Monstera, Cactus | From the start |
| Sunflower | 7 lifetime days with wins |
| Lavender Bush, Berry Bush | 30 lifetime days with wins |
| Peach Tree, Apple Tree | 60 lifetime days with wins |

Unlocks count days with wins across every plant, so breaks never take anything away. You can change your current plant's type in Profile without losing progress. Crop boxes and unlock days for each species live in `SPECIES` in `site/js/art.js`.
- Mood check-ins are optional and never affect growth.

### Light and dark mode

- The sun/moon button in each header (`site/js/theme-toggle.js`) is a plain-JavaScript port of the React `SunMoonThemeToggle` from 21st.dev. It keeps the same arc animation, sky crossfade, twinkling stars, page color fade and mid-swap reverse.
- The theme follows the system setting until you pick one. The choice is saved as `rooted:theme` in localStorage and applied before first paint, so there's no flash.
- Colors are CSS variables in `site/css/base.css`: `:root` for light, `html.dark` for dark. Scenery dims to dusk in dark mode, and the logo's lettering is flipped light.

### Accessibility

Keyboard navigation, visible focus, labelled controls, a skip link, live-region announcements, and a reduced-motion setting that follows the system or can be overridden in Profile.

## No accounts: backups, protection and install

- **Backup and restore:** Profile → "Keep your garden safe" saves a `rooted-backup-YYYY-MM-DD.json` file and restores one. The first-visit screen also offers "Restore a backup" for people on a new phone. Restored files are fully validated, so bad or edited files can't break the app.
- **Gentle reminder:** after the first bloom or 7 days with wins (then every 3 weeks if there are new wins), Home shows a calm "Keep your garden safe" banner. "Not now" quiets it for 3 weeks.
- **Protection:** the app asks the browser for persistent storage, so it won't auto-clear the garden (Safari can otherwise clear it after about 7 idle days).
- **Home screen:** `manifest.webmanifest`, icons in `assets/icons/`, and `sw.js` make Rooted installable and openable offline. The service worker is network-first, so updates always load when online.

## Launch checklist (done)

- **Pages:** `privacy.html`, `terms.html` and a custom `404.html` (Vercel serves it automatically, and so does the dev server). The contact lines use a `[your contact email]` placeholder to fill in.
- **Privacy notice:** `js/notice.js` shows a one-time "No cookies, no tracking" notice. Rooted sets no cookies and has no tracking, so there is nothing to consent to. If analytics are ever added, this must become an opt-in consent banner.
- **SEO:** titles, descriptions, canonical links, Open Graph and Twitter tags, `sitemap.xml` and `robots.txt`.
- **Security:** no secrets in the frontend. HTTPS is enforced by Vercel (HSTS), and `vercel.json` adds security headers.
- **Accessibility:** every image has alt text, decorative graphics are hidden from screen readers, all text meets WCAG AA contrast in both themes, and forms show inline errors that screen readers announce.
- **Performance:** logos are resized and only the current theme's logo loads; plant SVGs are minified. On a throttled slow-phone test, the largest content shows in under 1 second with almost no layout shift.

## Privacy

This is a prototype. Everything is saved in the browser's `localStorage` on one device. There are no accounts and nothing is uploaded. It isn't a secure account system, therapy, or medical care.

## Project kit

The original planning kit is in the numbered folders: `01_Product` through `06_Visual_References`. Start with `START_HERE.md`.
