# Responsive Layout Specification

**One website, multiple responsive compositions.** Do not create three unrelated websites.

| Device | Start with | Composition |
|---|---|---|
| Laptop/Desktop | 1440px × 900px frame | Full nav, split hero copy + plant scene, two-column dashboard |
| iPad landscape | ~1024px-wide frame | Tighter layout, 2 columns where they fit, reduce decoration |
| Tablet portrait | ~768px-wide frame | Content stacks or becomes one main column, simplified navigation |
| Mobile/iPhone | ~390px-wide frame | Single column; headline, supporting text, CTAs, then plant scene |

These are **design reference frames**, not rigid screen limits. Verify behavior at smaller/intermediate widths.

## Landing page
- Desktop: hero text left, large plant hero right, scenery across base.
- Tablet: smaller header, copy and plant share width or stack, fewer decorative items.
- Mobile: logo + compact menu; headline first, text and CTAs next, plant below; avoid tiny text and buttons.

## Dashboard
- Desktop: large plant zone + achievement form next to it; journal below/right.
- Tablet: plant hero above/beside form; journal moves down.
- Mobile: plant at top, achievement form immediately next, journal and other cards stacked. Consider simple bottom navigation **inside the app**, not on marketing page.

## CSS implementation guidance
- Start with semantic HTML and fluid spacing.
- Use `display: grid` or flex, `minmax()`, `clamp()`, `max-width`, percentage sizing.
- Set breakpoints only when layout actually needs to change. Example: `@media (max-width: 900px)` and `@media (max-width: 600px)`.
- Illustration SVGs scale crisp; keep aspect ratio (`height: auto`) and avoid unwanted cropping.
- Test at 320, 390, 768, 1024, 1440 and zoomed text (200%).
- Honor `prefers-reduced-motion`.
