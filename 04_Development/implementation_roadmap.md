# Rooted — Development Roadmap

## Recommended stack (when ready to code)
- **Design:** Figma.
- **Artwork:** Adobe Illustrator or Figma vectors, SVG exports.
- **Frontend:** HTML/CSS/JavaScript at first; React if your interface becomes more complex.
- **Styling:** Standard CSS, optionally Tailwind later.
- **Animations:** CSS for initial micro-interactions; Rive for complex plant states; Motion for React for UI transitions.
- **Backend, after a tested prototype:** Supabase or Firebase with appropriate authentication and restrictive access rules.
- **Deployment:** Vercel or another suitable frontend host.

## Phase A — Visual proof of concept
1. Create the landing page with actual HTML text and buttons.
2. Build responsive hero: desktop split layout, mobile stacked.
3. Add the original layered SVG plant.
4. Add a Dashboard screen with a working achievement input.
5. Use demo browser storage for early prototyping only.

## Phase B — Interactive experience
1. Plant has a consistent stage number (`seed`, `sprout`, `growing`, `thriving`, `blooming`).
2. Saving a win appends an entry to journal history.
3. Growth reaction plays; milestone occasionally changes stage.
4. Users can edit/delete entries without punitive state changes.
5. Journal and garden screens are navigable.

## Phase C — Real user accounts
1. Choose a backend and define data model (user, entries, plants, preferences).
2. Implement sign-in and private per-user access rules.
3. Validate input and rate-limit relevant endpoints.
4. Build privacy notice, data export and account deletion tools.
5. Keep sensitive reflections away from public analytics/logs and only collect what is needed.
6. Plan moderation/support flows only if a community feature is ever introduced.

## Phase D — Production quality
Responsive tests, keyboard tests, screen-reader tests, accessible focus, color contrast, reduced motion, optimization, privacy and security review, real user testing.

## Simple demo included
`demo_website/index.html` can open locally in a modern browser. It demonstrates the **landing page + achievement input + a plant reacting + local-only saved wins**. It is a small educational proof of concept, not a deployed secure app. No user accounts, encryption guarantees, or healthcare functionality.

## Suggested database model (future; not implemented in demo)
- `users`: id, created_at, display_name (minimal profile).
- `achievements`: id, user_id, text, category, created_at, updated_at.
- `plants`: id, user_id, species, name, stage, started_at.
- `preferences`: user_id, reduced_motion_override (optional), reminder settings.

Only collect mood data if research shows it is needed, and define privacy handling beforehand.
