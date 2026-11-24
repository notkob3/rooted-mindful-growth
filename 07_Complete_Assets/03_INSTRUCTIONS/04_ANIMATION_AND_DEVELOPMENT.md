# Animate the SVGs and build Rooted

## How assets are structured
Every SVG uses a **512 x 512 transparent artboard** with reusable group IDs. Relevant groups may include `pot`, `pot-face`, `ground`, `seed`, `stem`, `foliage`, `buds`, `flowers`, `fruit`, `cactus-body`, or `trunk`.

These files depict complete stage illustrations. A complete stage is NOT a perfect shape-morphing target for another stage. To create smooth continuous transitions, import the vectors into a motion editor, preserve stable layers and manually design in-between keyframes.

## Animation concept (gentle, playful, original)
- Idle: whole plant gently sways side to side, ~3-5 seconds.
- New entry: 120ms anticipatory compression -> 200ms bounce -> 350ms settle.
- New leaf: scale leaf 0% -> 110% -> 100%, around its stem attachment point.
- Bloom: flower petals scale outward with 60-100ms offsets.
- Fruit: small berries or apples pop in, staggered.
- Reduced motion: disable transforms or use subtle opacity change only.

## Figma to Rive workflow
1. Import an SVG stage into Figma/Illustrator; make sure stem, pot, leaves, and flowers are separate groups.
2. Refine the geometry and layer hierarchy so each moving element has its own pivot.
3. Import the layer-separated artwork into Rive (check current Rive SVG import guidance).
4. Create animations: `idle`, `celebrate`, `grow_leaf`, `bloom`, and optional `harvest`.
5. Build a state machine: `idle` by default, `celebrate` on any entry, `grow_leaf` when a threshold is reached.
6. Export a `.riv` runtime asset and call state-machine triggers from website events; respect reduced-motion settings.

## Website import (simple version)
```html
<img id="rooted-plant" src="../02_PLANT_SVGS/flower/stage_01_seed.svg" alt="Your plant is a seed" width="340" height="340">
```
JavaScript can swap the `src` path when the user reaches a stage. This is the easiest functional prototype, but it switches entire stage pictures; it will not animate individual vector layers inside an `<img>`.

## Animated SVG groups (advanced)
- Inline the SVG markup into the page or import SVG paths as React components; only then can CSS target individual groups, e.g. `#foliage`.
- You may use Rive for interactive character-like motion and Motion for React for page-level transitions and UI interactions.
- Ensure images have descriptive alt text, and keep visually decorative accents hidden from assistive tech.

## Example JS progression logic
```js
const thresholds = [1, 3, 7, 14, 30];
function getStage(totalUniqueLoggedDays) {
  let stage = 0;
  thresholds.forEach((threshold, idx) => {
    if (totalUniqueLoggedDays >= threshold) stage = idx + 1;
  });
  return stage; // 0 = before first entry, 1..5 = plant stage
}
```

## Data design notes
- Achievement: `{ id, user_id, date, category?, text, created_at, updated_at }`.
- Active plant: `{ user_id, species, nickname, planted_at, total_growth_days, stage }`.
- Unlocked species: `{ user_id, species, unlocked_at }`.
- Grow progress by distinct local calendar dates with at least one valid entry, not by raw number of entries.
- For multiple plants, define whether each has its own cycle and store the progress accordingly. A user's **lifetime logged-day unlock count** can be shared across cycles.
- Supabase/Firebase authentication and database security rules must prevent users from reading other users' private entries.
- Avoid using localStorage for actual sensitive user records in the production app; local demo storage is for non-sensitive mock data only.

## Performance and file handling
- Load only the current plant stage rather than all 45 SVGs simultaneously.
- SVGs scale without blurring. Optimize with a tool like SVGO only after verifying group IDs are preserved (don't remove IDs if animation code uses them).
- Use lazy-loading for off-screen decorative items.
- Prefer original simple SVG assets to turning full mockup screenshots into UI.
