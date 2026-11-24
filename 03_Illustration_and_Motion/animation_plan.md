# Plant Motion and Interactive Animation Plan

## Goals
Create the playful, expressive **feeling** of rounded animated vector artwork without copying an existing brand's characters. Motion should reinforce achievements and remain gentle.

## States
| State | Motion | Trigger |
|---|---|---|
| Idle | Tiny leaf sway, slow breathing-like movement | Plant on screen |
| Achievement acknowledged | Pot gently squashes then settles; leaves bounce | Saved win |
| New leaf | Leaf scales/unfurls from stem, slight overshoot | Growth milestone |
| Thriving | Stem gently lengthens; additional leaves appear | Later milestone |
| Bloom | Flower pops open, a few petals/sparkles | Final milestone |
| Welcome back | Subtle sway and friendly greeting | Return visit |

## Storyboard: adding one win
1. Press CTA: compress 95% scale and release (~120–180ms).
2. Save entry and confirm success. Never block saving behind animation.
3. Plant anticipates: small downward compression (~100ms).
4. Leaves and stem bounce upward (~300–450ms).
5. If milestone: new leaf grows from 0 to 100% with slight overshoot (~400–650ms).
6. Show a brief copy line: `Another little win!`.
7. Return to subtle idle, without forcing a continuous loop.

All durations are design proposals, not fixed requirements.

## Tools
- **Illustrator / Figma:** create layered SVG assets.
- **Rive:** state machines and interactive plant animations.
- **CSS / Motion for React:** buttons, cards, UI transitions, micro-interactions.
- Avoid heavy WebGL/3D for first version; 2D vectors are enough.

## Accessibility / performance
- Respect `prefers-reduced-motion: reduce` and provide no-animation alternative.
- Avoid fast flashing or excessive confetti; keep attention on content.
- Animate `transform`/`opacity` where possible; avoid layout jank.
- SVG sizes should be small and responsive; test on phones.
- No punitive plant reactions on days without entries.

## Deliverables
Editable source art → named parts / layers → exported SVGs → animation states → integrated website interactions → reduced-motion tests.
