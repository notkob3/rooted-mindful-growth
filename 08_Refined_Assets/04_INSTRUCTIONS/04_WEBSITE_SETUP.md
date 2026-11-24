# Putting the assets into a website

Recommended stack: Figma for layout, Illustrator or Figma for edits, React + CSS for the website, Motion or Rive for interactions, and Supabase/Firebase only once user accounts and secure journaling are needed.

Suggested directory layout:
```
public/
  brand/rooted_logo_clean_between_os.png
  plants/flower/flower_stage_01_seed.svg
  plants/flower/flower_stage_02_sprout.svg
  ...
```

JavaScript growth logic example:
```js
function plantStage(totalDaysLogged) {
  if (totalDaysLogged >= 30) return 5;
  if (totalDaysLogged >= 14) return 4;
  if (totalDaysLogged >= 7) return 3;
  if (totalDaysLogged >= 3) return 2;
  return 1;
}
```

For production, use the SVGs directly (they scale without blurring), use an image fallback if animation is off, ensure alt text, and let users edit/delete entries. Test on desktop/tablet/mobile and respect reduced-motion preferences.
