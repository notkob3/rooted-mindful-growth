# Importing and animating Rooted's SVG plants

## Figma
1. Create a 1440×900 desktop frame and matching 1024px tablet / 390px mobile frames.
2. Import the logo PNG or SVG into a header component.
3. Drag an individual plant SVG onto your canvas. Each file is 512×512 with a transparent background.
4. Duplicate the SVG component, then swap its plant and stage with other files.
5. In the Layers panel, expand SVG groups such as `flowerpot`, `stem`, `foliage`, `flower`, `fruit`, and `ground`. The SVGs use named groups.
6. Design the achievement form. Prototype adding a win to switch from stage to stage.

## Website
Use `<img src="/assets/plants/flower/flower_stage_02_sprout.svg" alt="...">` for simple stage images. For leaf-by-leaf animation, inline the SVG in your React app and animate the elements/groups by ID or data-layer attributes.

## Motion
- Idle: leaves sway a few degrees.
- Achievement: 250–500ms stretch and settle on the plant.
- New stage: stem rises, leaves scale from 0, then flower blooms or fruit pops in.
- Respect `prefers-reduced-motion` and make animation optional.
- Avoid flashing, jarring transitions, or pressure-based streak mechanics.

## Caution
These are vector illustrations with named groups, but they are not fully rigged animation projects. Rive/After Effects or CSS animation work is still needed to produce smooth intermediate motion.
