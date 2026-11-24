# Illustration Asset Checklist & Layering Guide

The PNG references in `06_Visual_References` are **flattened**. To recreate the illustrated website professionally, make actual independent SVG/vector elements in Illustrator or Figma.

## Priority A — Main plant
- Seed / sprout / growing / thriving / blooming stages.
- One consistent original plant silhouette throughout all stages.
- Editable separate components: pot base, pot lip, soil, stem, left leaf, right leaf, new leaves, branches, buds, flowers, optional eyes/mouth, highlights, shadows.
- Consistent anchor/pivot placement for leaves and stem to make animation easier.

## Priority B — Scene
- Foreground grassy hill; midground bushes; lavender background blobs; clouds.
- White, lavender, and yellow flowers; rounded stones; grass tufts.
- Optional small watering can and colorful celebration strokes.
- Individual assets behind the UI, not baked into one large canvas.

## Priority C — UI
- Rooted wordmark + sprout mark; favicon.
- Home, My Garden, Journal, Profile icons.
- Achievement category icons (school/work, self-care, wellness, relationships, personal growth, responsibilities).
- Mood choices and journal/calendar leaf indicator.
- Buttons, cards, form fields as Figma components / HTML-CSS, **not** images.

## SVG export tips
- Export simple vector assets as SVG; raster effects may require PNG/WebP.
- Keep layers/groups consistently named (`pot`, `stem`, `leaf-left`, etc.).
- In Figma, inspect imported SVG layer organization; a complex SVG may need cleanup.
- Export large scenic images at 2x if rasterizing.
- Avoid embedding text in the illustration when that text should remain editable/responsive.
- Store source `.fig` / `.ai` files in your own design workspace; they are **not** included in this ZIP because those files have not been created.

## Suggested folder names
`assets/plants/`, `assets/pots/`, `assets/environment/`, `assets/icons/`, `assets/animations/`.

## Included starting artwork
`starter_svg/rooted_sprout_layered.svg` is a simple, original editable demo created for this kit—not the exact plant shown in the reference mockups. Use it as a starting point to refine in Figma or Illustrator.
