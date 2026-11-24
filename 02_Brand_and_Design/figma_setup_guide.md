# Figma — From Reference Image to Editable Rooted Website

## 0. Start here
1. Create a **new Figma design file** named `Rooted — Website Design`.
2. Add pages: `00 References`, `01 Brand Guidelines`, `02 Components`, `03 Wireframes`, `04 High-Fidelity Screens`, `05 Prototype`.
3. Import `06_Visual_References/landing_page_reference.png` to the References page. **Do not treat the reference PNG as editable UI.**
4. In Brand Guidelines, create six color styles using `design_tokens.json` and add Nunito typography styles.

## 1. Create your first frame
- Press **F** → Desktop → choose or set **1440 × 900**.
- Background fill: **`#F8F5EC`**.
- Suggested content gutter: **64–80px** on desktop.
- Optional layout grid: **12 columns** with a 24px gutter, centered within the content area.
- Add a 72–88px high navigation region.

## 2. Build the landing page in editable layers
1. Draw/create the Rooted logo on the top left (or import an SVG starting point).
2. Add nav items `How It Works`, `Features`, `About`, `Log In`, `Get Started`.
3. Add headline on the left: `Your growth starts with the little things.`
4. Add subheading: `Celebrate your everyday achievements and watch them blossom into something beautiful.`
5. Add primary button `Start Growing` and secondary button `See How It Works`.
6. Reserve right area for large stylized plant and pot; keep the plant/group distinct from background decorations.
7. Place simple sky/cloud and lower garden scenery behind, using independent editable groups.
8. Refine spacing, alignment, hierarchy, and text readability.

## 3. Build reusable components
- Button / Primary, Button / Secondary (default, hover, pressed, disabled, focus states).
- Navbar / Desktop and Navbar / Compact.
- Text Input / Achievement.
- Card / Today's Wins, Card / Journal, Card / Mood.
- Navigation icon; category chip; check-in indicator; plant stage.
- Use **Auto Layout** (Shift + A) for button groups, nav items, forms, and content cards.

## 4. Build dashboard
- Main heading: `Hey there! Ready to grow?`
- Large plant display on left or central hero area.
- Right achievement-entry card.
- Journal preview and optional mood card alongside/below.
- Growth progress should be gentle and not overly quantified.

## 5. Adapt to tablets and phones
Duplicate the desktop frame, then **recompose** it at `1024px`, `768px`, and `390px` widths. Don't just scale down.
- Desktop: broad two-column hero with full nav.
- Tablet: fewer columns, larger vertical spacing, often image below copy.
- Phone: single-column, compact menu, big touch-friendly CTA, illustration below copy, bottom/compact nav in app area.
- Use auto layout and constraints so elements resize sensibly.

## 6. Make a clickable prototype
- Start Growing → onboarding/dashboard (concept screen).
- Add Achievement → success state / plant growth stage.
- My Garden → plant gallery.
- Journal → entries/calendar.
- Include a reduced-motion-friendly interaction plan; Figma animations are prototypes, not production code.

## 7. Present laptop + iPad + iPhone together
1. Export **each screen only** as a high-resolution PNG.
2. Place each screenshot into a **device mockup template** with transparent screen opening (or a Figma mockup plugin).
3. Arrange laptop in the back, iPad to one side, phone in front, as in the reference.
4. Keep the devices as **presentation components**, separate from the actual responsive design frames.

## When you're finished
- Editable frame structure, not a flattened screenshot.
- Reusable components and color/text styles.
- 1440/1024/768/390-width layouts.
- Layer groups named clearly (`Hero/Plant/LeftLeaf`, `Hero/Garden/Cloud1`, etc.).
- Exported screenshots plus a clickable prototype.
