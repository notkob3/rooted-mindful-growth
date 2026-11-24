# How to use the Rooted assets in Figma

## Set up a file
1. Create a new Figma design file: **Rooted — Mindful Growth**.
2. Make pages: `01 Brand`, `02 Components`, `03 Plant Assets`, `04 Desktop`, `05 Tablet`, `06 Mobile`, and `07 Prototype`.
3. Create colors from `01_FONTS_AND_BRAND.md` and set type styles (Nunito recommended).
4. Start desktop at **1440 x 900**, tablet at **768 x 1024** or **1024 x 1366**, phone at **390 x 844**. These are starting frame sizes, not rigid browser breakpoints.

## Import SVG growth stages
1. Open `02_PLANT_SVGS/flower/stage_01_seed.svg` in a browser or drag it into the Figma canvas.
2. Repeat for stage 02–05. Organize each in a named component frame.
3. Figma generally imports SVG shapes as editable vector objects/groups. Expand nested layers in the sidebar.
4. SVG groups are named `pot`, `pot-face`, `stem`, `foliage`, `flowers`, `fruit`, etc. Keep their group names and align all stages on a **512 x 512** transparent artboard.
5. Build a component set: `Plant/Flower` with a `stage` variant containing the five states.
6. Make separate component sets for each species, then use **instances** on dashboards.
7. The SVGs use only vector shapes and gradients, but imported appearances may vary slightly; inspect and adjust colors in Figma.
8. To refine the geometry, edit leaf paths, customize faces, adjust shadows and plant silhouettes. Treat SVGs as starter art, not a final mandatory style.

## Add the logo
- Drag `01_LOGO/rooted_logo_web_transparent.png` into your header (transparent background already provided).
- For editable typography, drag `01_LOGO/rooted_logo_editable_alternative.svg`; replace text with your chosen font and recreate as needed. It is an alternate version, not an exact traced match to the PNG.
- Use `rooted_icon.svg` for compact navigation and favicon exploration.

## Responsive Figma setup
- Desktop: horizontal nav; hero in two columns; garden scene on one side, entry on the other.
- Tablet: smaller hero columns or a stack; fewer cards across.
- Mobile: one column; place plant below headline; achievement entry prominent; collapsed menu.
- Use **Auto Layout**, constraints, reusable text styles, spacing tokens (8, 12, 16, 24, 32, 48), and nested components.
- Present screens in device mockup templates only *after* designing the real responsive frames.

## Prototype first
- Welcome -> Pick Starter Plant -> Dashboard -> Log a Win -> Growth Celebration -> My Garden.
- Set `On Click` prototype interactions for each transition.
- To simulate stages, switch to a corresponding component variant. For sophisticated continuous vector animation, use Rive or a web implementation.

## Suggested first-session milestones
[ ] Figma file and pages created
[ ] Color styles and fonts added
[ ] Logo imported into desktop header
[ ] Flower: all five SVGs imported and grouped
[ ] Landing page frame designed
[ ] Basic dashboard frame designed
[ ] First prototype interaction connected
