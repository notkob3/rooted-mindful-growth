/* Sun / moon theme toggle — vanilla JS port of the React `SunMoonThemeToggle`
 * (21st.dev component, originally from CCgather's header).
 *
 * Same behavior as the original:
 *  - the moon sets and the sun rises along one arc (and back), Web Animations API
 *  - night / day sky with twinkling stars cross-fades inside the button
 *  - toggles the `.dark` class on <html> and fades page colors over `duration`
 *  - clicking mid-swap reverses the running animation from where it is
 *  - stores the choice in localStorage
 * Rooted additions: respects the in-app motion setting (html[data-motion]) as well
 * as the system reduced-motion preference.
 *
 * Usage: <span data-theme-toggle data-size="40"></span>  (auto-mounted on load)
 */
(function () {
  "use strict";

  var STORAGE_KEY = "rooted:theme";
  var DURATION = 1740; // sun / moon swap inside the button
  var PAGE_FADE = 900; // whole-page color cross-fade (shorter, so text is never murky for long)

  var MOON = { side: -1, spin: 25 };
  var SUN = { side: 1, spin: 120 };
  var ARC_RADIUS = 115;
  var QUARTER_TURN = Math.PI / 2;
  var KEYFRAME_STEPS = 30;
  var NIGHT_SKY = "linear-gradient(180deg, #090f2a 0%, #16204b 60%, #2a2f66 100%)";
  var DAY_SKY = "linear-gradient(180deg, #4ea8ff 0%, #9fd3ff 60%, #e3f3ff 100%)";
  var STARS = [
    { x: 24, y: 22, r: 1.6, t: 2100 },
    { x: 66, y: 16, r: 1.2, t: 2600 },
    { x: 80, y: 42, r: 1.8, t: 1900 },
    { x: 38, y: 58, r: 1.1, t: 2900 },
    { x: 58, y: 74, r: 1.4, t: 2300 },
    { x: 14, y: 72, r: 1.2, t: 2500 },
  ];
  var SKY_EASING = "cubic-bezier(0.65, 0, 0.35, 1)";
  var PAGE_FADE_STYLE_ID = "sun-moon-theme-fade";
  var PAGE_FADE_PROPERTIES = "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, box-shadow";

  // lucide-react icons (Moon, Sun), same paths as the lucide package
  var MOON_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  var SUN_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';

  var pageFadeCleanup = 0;

  // Both bodies ride one circle centered below the button, like a sky dome:
  // angle 0 is the middle of the button, a quarter turn is past the lower corner.
  function arcPoint(side, angle) {
    return { x: side * ARC_RADIUS * Math.sin(angle), y: ARC_RADIUS * (1 - Math.cos(angle)) };
  }
  function easeInCubic(t) { return t * t * t; }
  function easeOutBack(t) {
    var o = 1.4;
    return 1 + (o + 1) * Math.pow(t - 1, 3) + o * Math.pow(t - 1, 2);
  }
  function settingKeyframes(b) {
    var out = [];
    for (var i = 0; i <= KEYFRAME_STEPS; i++) {
      var t = i / KEYFRAME_STEPS;
      var tr = easeInCubic(t);
      var p = arcPoint(b.side, tr * QUARTER_TURN);
      out.push({ offset: t, transform: "translate(" + p.x + "%, " + p.y + "%) rotate(" + b.side * b.spin * tr + "deg)", opacity: t < 0.55 ? 1 : (1 - t) / 0.45 });
    }
    return out;
  }
  function risingKeyframes(b) {
    var out = [];
    for (var i = 0; i <= KEYFRAME_STEPS; i++) {
      var t = i / KEYFRAME_STEPS;
      var rem = 1 - easeOutBack(t);
      var p = arcPoint(b.side, rem * QUARTER_TURN);
      out.push({ offset: t, transform: "translate(" + p.x + "%, " + p.y + "%) rotate(" + b.side * b.spin * rem + "deg) scale(" + (1 - 0.28 * rem) + ")", opacity: Math.min(1, t / 0.3) });
    }
    return out;
  }
  var KEYFRAMES = {
    moonSets: settingKeyframes(MOON),
    moonRises: risingKeyframes(MOON),
    sunSets: settingKeyframes(SUN),
    sunRises: risingKeyframes(SUN),
  };

  function reducedMotion() {
    var m = document.documentElement.dataset.motion;
    if (m === "reduce") return true;
    if (m === "full") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function readTheme() {
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
  }
  var activeFade = null;

  function setThemeClass(theme) {
    document.documentElement.classList.toggle("dark", theme === "dark");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#131B17" : "#F8F5EC");
  }

  function applyTheme(theme, duration) {
    if (duration <= 0 || reducedMotion()) {
      setThemeClass(theme);
      return;
    }
    // Preferred: cross-fade a snapshot of the whole page (View Transitions). Every
    // color — text, headings, logo, scenery — fades together on one smooth curve,
    // instead of hundreds of per-element color transitions that can restart or snap.
    if (typeof document.startViewTransition === "function") {
      if (activeFade) activeFade.skipTransition();
      document.documentElement.style.setProperty("--theme-fade", PAGE_FADE + "ms");
      activeFade = document.startViewTransition(function () { setThemeClass(theme); });
      // When the page is hidden the browser skips the fade; the theme still switches, so ignore it.
      activeFade.ready.catch(function () {});
      activeFade.finished.finally(function () { activeFade = null; });
      return;
    }
    // Fallback for browsers without View Transitions: per-element color transitions.
    {
      var style = document.getElementById(PAGE_FADE_STYLE_ID);
      if (!style) {
        style = document.createElement("style");
        style.id = PAGE_FADE_STYLE_ID;
        document.head.appendChild(style);
      }
      style.textContent =
        "*, *::before, *::after { transition-property: " + PAGE_FADE_PROPERTIES + " !important; transition-duration: " + duration +
        "ms !important; transition-timing-function: cubic-bezier(0.65, 0, 0.35, 1) !important; transition-delay: 0s !important; }";
      window.clearTimeout(pageFadeCleanup);
      pageFadeCleanup = window.setTimeout(function () { style.remove(); }, duration + 100);
    }
    setThemeClass(theme);
  }

  function restingStyle(el, body, visible) {
    el.style.transform = visible ? "none" : "translate(" + body.side * ARC_RADIUS + "%, " + ARC_RADIUS + "%)";
    el.style.opacity = visible ? "1" : "0";
  }

  /** Build one toggle inside `mount`. */
  function create(mount) {
    var size = Number(mount.getAttribute("data-size")) || 40;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theme-toggle";
    btn.setAttribute("data-slot", "theme-toggle");
    btn.style.width = size + "px";
    btn.style.height = size + "px";

    var stars = STARS.map(function (s) {
      return '<span data-star class="tt-star" style="left:' + s.x + "%;top:" + s.y + "%;width:" + s.r * 2 + "px;height:" + s.r * 2 + 'px"></span>';
    }).join("");
    btn.innerHTML =
      '<span class="tt-sky" data-sky="night" aria-hidden="true" style="background:' + NIGHT_SKY + '">' + stars + "</span>" +
      '<span class="tt-sky" data-sky="day" aria-hidden="true" style="background:' + DAY_SKY + '"></span>' +
      '<span class="tt-body tt-moon" data-body="moon" aria-hidden="true">' + MOON_SVG + "</span>" +
      '<span class="tt-body tt-sun" data-body="sun" aria-hidden="true">' + SUN_SVG + "</span>";
    mount.replaceWith(btn);

    var night = btn.querySelector('[data-sky="night"]');
    var day = btn.querySelector('[data-sky="day"]');
    var moon = btn.querySelector('[data-body="moon"]');
    var sun = btn.querySelector('[data-body="sun"]');
    var flight = [];
    var shown = readTheme();

    function paintResting(theme) {
      btn.setAttribute("data-state", theme);
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
      restingStyle(moon, MOON, theme === "dark");
      restingStyle(sun, SUN, theme === "light");
      night.style.opacity = theme === "dark" ? "1" : "0";
      day.style.opacity = theme === "light" ? "1" : "0";
    }

    function swap(next) {
      // Toggling again mid-flight asks for the previous theme: play the running swap backwards.
      if (flight.length) {
        paintResting(next);
        flight.forEach(function (a) { a.reverse(); });
        return;
      }
      paintResting(next);
      if (typeof moon.animate !== "function" || reducedMotion()) return;
      var toLight = next === "light";
      var setting = (toLight ? moon : sun).animate(toLight ? KEYFRAMES.moonSets : KEYFRAMES.sunSets, { duration: DURATION * 0.65, fill: "both" });
      var rising = (toLight ? sun : moon).animate(toLight ? KEYFRAMES.sunRises : KEYFRAMES.moonRises, { duration: DURATION * 0.64, delay: DURATION * 0.36, fill: "both" });
      var skyOpts = { duration: DURATION, easing: SKY_EASING, fill: "both" };
      var pair = [
        setting,
        rising,
        night.animate([{ opacity: toLight ? 1 : 0 }, { opacity: toLight ? 0 : 1 }], skyOpts),
        day.animate([{ opacity: toLight ? 0 : 1 }, { opacity: toLight ? 1 : 0 }], skyOpts),
      ];
      flight = pair;
      Promise.all(pair.map(function (a) { return a.finished; })).then(
        function () {
          if (flight !== pair) return;
          flight = [];
          pair.forEach(function (a) { a.cancel(); });
        },
        function (err) { if (!(err && err.name === "AbortError")) throw err; }
      );
    }

    paintResting(shown);

    btn.addEventListener("click", function () {
      var next = readTheme() === "dark" ? "light" : "dark";
      try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* storage off */ }
      applyTheme(next, PAGE_FADE);
    });

    // Follow the <html> class so every toggle on the page (and other tabs) stays in sync.
    new MutationObserver(function () {
      var t = readTheme();
      if (t !== shown) { shown = t; swap(t); }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    if (!reducedMotion() && typeof night.animate === "function") {
      Array.prototype.forEach.call(night.querySelectorAll("[data-star]"), function (star, i) {
        star.animate([{ opacity: 0.35 }, { opacity: 1 }, { opacity: 0.35 }], {
          duration: (STARS[i] && STARS[i].t) || 2400, delay: -i * 530, iterations: Infinity, easing: "ease-in-out",
        });
      });
    }
  }

  // Keep tabs in sync when the theme changes in another tab
  window.addEventListener("storage", function (e) {
    if (e.key === STORAGE_KEY && (e.newValue === "light" || e.newValue === "dark")) applyTheme(e.newValue, 0);
  });

  function mountAll() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-theme-toggle]"), create);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountAll);
  else mountAll();

  window.RootedTheme = { apply: applyTheme, read: readTheme, STORAGE_KEY: STORAGE_KEY };
})();
