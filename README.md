# Rooted — Small Wins. Real Growth.

A gentle daily-reflection website. Write down everyday achievements and watch an illustrated plant grow through five stages: Seed → Sprout → Growing → Thriving → Blooming.

## Run it

No install or build step. Either:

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
- Missed days, edits and deletions never shrink or reset a plant.
- A bloomed plant can move to My Garden, and a new seed is planted.
- Mood check-ins are optional and never affect growth.

### Accessibility

Keyboard navigation, visible focus, labelled controls, a skip link, live-region announcements, and a reduced-motion setting that follows the system or can be overridden in Profile.

## Privacy

This is a prototype. Everything is saved in the browser's `localStorage` on one device. There are no accounts and nothing is uploaded. It isn't a secure account system, therapy, or medical care.

## Project kit

The original planning kit is in the numbered folders: `01_Product` through `06_Visual_References`. Start with `START_HERE.md`.
