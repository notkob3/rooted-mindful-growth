/* Rooted artwork
 * ---------------------------------------------------------------
 * Every illustration on the site is drawn here, in one place, so it can
 * be swapped for hand-drawn SVGs later. Plant parts use named groups
 * (data-part="pot", "soil", "stem", "leaf-top", "flower", "face"…) that
 * match the layer names in 03_Illustration_and_Motion.
 */
(function () {
  "use strict";

  var C = {
    leaf: "#8FC44C", leafShade: "#6DA740", leafLight: "#C7E688",
    stem: "#6FA63F", stemLight: "#8BC14C",
    pot: "#CB9277", potShade: "#AC6F58", potRim: "#E0A184", potRimShade: "#B97A60", potLight: "#EDB49A",
    soil: "#6B4A36", soilDeep: "#8E5641", seed: "#A9744F",
    face: "#2F3B34", mouth: "#7E3F3A", blush: "#ED9F97",
    petal: "#FFFFFF", petalShade: "#D9D3E9", center: "#F2C14E", ray: "#F2C14E",
  };

  /* 5 growth stages. `top` = y position of the stem tip in the 400×440 plant canvas. */
  var STAGES = [
    { key: "seed", label: "Seed", top: null },
    { key: "sprout", label: "Sprout", top: 186 },
    { key: "growing", label: "Growing", top: 158 },
    { key: "thriving", label: "Thriving", top: 122 },
    { key: "blooming", label: "Blooming", top: 104 },
  ];

  /* Leaf pairs per stage: [offset below stem tip, name, angle, scale] */
  var LEAVES = {
    sprout: [[0, "top", -20, 1.3]],
    growing: [[0, "top", -22, 1.25], [62, "low", -8, 0.8]],
    thriving: [[0, "top", -24, 1.25], [50, "mid", -12, 0.98], [104, "low", -4, 0.72]],
    blooming: [[32, "top", -18, 1.2], [78, "mid", -10, 0.95], [126, "low", -2, 0.7]],
  };

  function leaf(x, y, angle, scale, side, name) {
    var flip = side === "left" ? -1 : 1;
    return (
      '<g class="leaf-anchor" transform="translate(' + x + " " + y + ") scale(" + flip * scale + " " + scale + ") rotate(" + angle + ')">' +
      '<g class="leaf leaf-' + side + '" data-part="leaf-' + name + "-" + side + '">' +
      '<path d="M0 0 C18 -40 70 -52 104 -26 C86 12 34 22 0 0Z" fill="' + C.leaf + '"/>' +
      '<path d="M0 0 C30 -14 70 -22 104 -26 C86 12 34 22 0 0Z" fill="' + C.leafShade + '"/>' +
      '<path d="M36 -30 Q52 -38 70 -36" fill="none" stroke="' + C.leafLight + '" stroke-width="8" stroke-linecap="round"/>' +
      "</g></g>"
    );
  }

  function pot(face) {
    var out =
      '<g data-part="pot">' +
      '<path d="M112 296 H288 L272 398 Q268 418 246 420 H154 Q132 418 128 398 Z" fill="' + C.pot + '"/>' +
      '<path d="M288 296 L272 398 Q268 418 246 420 H228 Q252 414 256 394 L270 296 Z" fill="' + C.potShade + '" opacity=".55"/>' +
      '<rect x="134" y="314" width="22" height="46" rx="11" fill="' + C.potLight + '" opacity=".75"/>' +
      '<rect x="96" y="264" width="208" height="40" rx="20" fill="' + C.potRim + '"/>' +
      '<rect x="104" y="292" width="192" height="10" rx="5" fill="' + C.potRimShade + '" opacity=".45"/>' +
      '<rect x="116" y="271" width="58" height="8" rx="4" fill="#F3C4AC"/>' +
      "</g>" +
      '<g data-part="soil">' +
      '<ellipse cx="200" cy="272" rx="90" ry="11" fill="' + C.soilDeep + '"/>' +
      '<ellipse cx="200" cy="274" rx="82" ry="8" fill="' + C.soil + '"/>' +
      "</g>";
    if (face) {
      out +=
        '<g data-part="face" class="face">' +
        '<g class="eyes">' +
        '<path d="M166 346 Q175 333 184 346" fill="none" stroke="' + C.face + '" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M216 346 Q225 333 234 346" fill="none" stroke="' + C.face + '" stroke-width="6" stroke-linecap="round"/>' +
        "</g>" +
        '<path d="M188 358 Q200 378 212 358 Z" fill="' + C.mouth + '" stroke="' + C.mouth + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<ellipse cx="156" cy="362" rx="11" ry="6.5" fill="' + C.blush + '" opacity=".75"/>' +
        '<ellipse cx="244" cy="362" rx="11" ry="6.5" fill="' + C.blush + '" opacity=".75"/>' +
        "</g>";
    }
    return out;
  }

  function flower(top) {
    var petals = "";
    for (var i = 0; i < 6; i++) {
      petals +=
        '<g transform="rotate(' + i * 60 + ')">' +
        '<ellipse cx="0" cy="-25" rx="16" ry="20" fill="' + C.petalShade + '"/>' +
        '<ellipse cx="-2" cy="-27" rx="14" ry="17" fill="' + C.petal + '"/>' +
        "</g>";
    }
    return (
      '<g transform="translate(200 ' + (top - 12) + ') scale(1.35)"><g class="flower" data-part="flower">' +
      petals +
      '<circle r="15" fill="' + C.center + '"/>' +
      '<circle cx="-5" cy="-5" r="5" fill="#FBE39B"/>' +
      "</g></g>"
    );
  }

  function rays(top) {
    var y = (top || 230) - 62;
    return (
      '<g class="rays" data-part="rays" stroke="' + C.ray + '" stroke-width="10" stroke-linecap="round">' +
      '<path d="M296 ' + (y + 6) + " l-10 -24\"/>" +
      '<path d="M326 ' + (y - 4) + ' l0 -28"/>' +
      '<path d="M354 ' + (y + 8) + ' l14 -22"/>' +
      "</g>"
    );
  }

  /**
   * Draw a plant at a growth stage (0–4).
   * opts: { face: true, rays: false, label: "…" }
   */
  function renderPlant(stage, opts) {
    opts = opts || {};
    stage = Math.max(0, Math.min(4, stage | 0));
    var s = STAGES[stage];
    var face = opts.face !== false;
    var label = opts.label || "A " + s.label.toLowerCase() + " in a terracotta pot";
    var greens = "";

    if (s.key === "seed") {
      greens =
        '<g data-part="seed">' +
        '<ellipse cx="200" cy="270" rx="17" ry="12" fill="' + C.seed + '"/>' +
        '<ellipse cx="194" cy="266" rx="6" ry="3.5" fill="#C99470"/>' +
        '<path d="M202 262 Q200 248 212 242" fill="none" stroke="' + C.stem + '" stroke-width="7" stroke-linecap="round"/>' +
        leaf(211, 243, -30, 0.26, "right", "tip") +
        "</g>";
    } else {
      var top = s.top;
      greens =
        '<g data-part="stem">' +
        '<path d="M200 276 C193 240 207 ' + (top + 50) + " 200 " + top + '" fill="none" stroke="' + C.stem + '" stroke-width="15" stroke-linecap="round"/>' +
        '<path d="M205 258 C200 236 209 ' + (top + 60) + " 205 " + (top + 22) + '" fill="none" stroke="' + C.stemLight + '" stroke-width="4" stroke-linecap="round" opacity=".8"/>' +
        "</g>";
      var pairs = LEAVES[s.key];
      // draw lower leaves first so top leaves overlap them
      for (var i = pairs.length - 1; i >= 0; i--) {
        var p = pairs[i];
        var y = top + p[0];
        greens += leaf(201, y, p[2], p[3], "left", p[1]) + leaf(199, y, p[2], p[3], "right", p[1]);
      }
      if (s.key === "blooming") greens += flower(top);
    }

    // Crop empty sky above small plants so they don't float in blank space.
    var minY = [190, 50, 20, 0, 0][stage];
    return (
      '<svg class="plant-svg" viewBox="0 ' + minY + " 400 " + (440 - minY) + '" role="img" aria-label="' + label + '" data-stage="' + s.key + '">' +
      '<ellipse cx="200" cy="424" rx="112" ry="12" fill="#2F3B34" opacity=".12"/>' +
      '<g class="plant-root">' +
      '<g class="greens">' + greens + "</g>" +
      '<g class="pot-group">' + pot(face) + "</g>" +
      "</g>" +
      (opts.rays ? rays(s.top) : "") +
      "</svg>"
    );
  }

  /* ---------- Scenery (kept behind content, decorative only) ---------- */

  function cloud(x, y, s) {
    return (
      '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' +
      '<path d="M0 60 Q0 30 32 30 Q40 0 76 4 Q104 -14 130 14 Q168 12 170 44 Q190 50 186 64 Q182 76 160 76 H14 Q0 76 0 60Z" fill="#FFFFFF"/>' +
      '<path d="M14 76 H160 Q182 76 186 64 Q150 70 120 64 Q80 74 40 66 Q18 64 4 62 Q4 76 14 76Z" fill="#ECE7F4"/>' +
      "</g>"
    );
  }

  function daisy(x, y, s, petal, center) {
    var p = "";
    for (var i = 0; i < 5; i++) p += '<ellipse cx="0" cy="-13" rx="9" ry="12" transform="rotate(' + i * 72 + ')" fill="' + petal + '"/>';
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' + p + '<circle r="7" fill="' + center + '"/></g>';
  }

  function stem(x, y, h) {
    return '<path d="M' + x + " " + y + " q-4 " + h / 2 + " 2 " + h + '" stroke="#4E8B4A" stroke-width="5" fill="none" stroke-linecap="round"/>';
  }

  function tuft(x, y, s) {
    return (
      '<g transform="translate(' + x + " " + y + ") scale(" + s + ')" fill="#5E9E4A">' +
      '<path d="M0 0 Q-6 -22 -16 -30 Q-4 -24 4 -4Z"/><path d="M4 0 Q6 -28 2 -40 Q14 -26 12 0Z"/><path d="M12 0 Q22 -22 32 -26 Q24 -12 18 2Z"/>' +
      "</g>"
    );
  }

  function stone(x, y, s) {
    return (
      '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' +
      '<path d="M0 30 Q2 4 34 2 Q70 0 76 26 Q78 36 66 38 H8 Q0 38 0 30Z" fill="#CFC8C0"/>' +
      '<path d="M40 38 Q66 34 72 18 Q80 30 66 38Z" fill="#B5ADA4"/>' +
      '<path d="M14 18 Q20 10 32 9" stroke="#E6E1DA" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      "</g>"
    );
  }

  function bigLeaf(x, y, angle, s, fill, vein) {
    return (
      '<g transform="translate(' + x + " " + y + ") rotate(" + angle + ") scale(" + s + ')">' +
      '<path d="M0 0 C-30 -60 -10 -150 40 -190 C90 -150 100 -60 0 0Z" fill="' + fill + '"/>' +
      '<path d="M4 -10 Q30 -90 38 -170" stroke="' + vein + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      "</g>"
    );
  }

  /** Landing hero scenery. viewBox 1440×760, anchored to the bottom. */
  function renderHeroScene() {
    return (
      '<svg class="hero-scene" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' +
      // lavender blobs behind the plant
      '<path d="M860 620 Q820 470 930 430 Q960 330 1080 350 Q1150 270 1250 330 Q1360 330 1370 440 Q1450 480 1420 620Z" fill="#E6DFF2"/>' +
      cloud(800, 120, 1.05) + cloud(1240, 210, 0.75) + cloud(120, 90, 0.5) +
      // right side foliage
      bigLeaf(1400, 640, 30, 1.05, "#3F7F57", "#2E6446") + bigLeaf(1340, 620, 8, 0.75, "#5E9E5A", "#4B8549") +
      bigLeaf(880, 640, -38, 0.6, "#5E9E5A", "#4B8549") +
      // back hill + bushes
      '<path d="M0 640 C220 590 440 600 620 620 C820 600 1100 560 1440 600 V760 H0Z" fill="#8FBF55"/>' +
      '<g fill="#4F9150"><circle cx="840" cy="610" r="48"/><circle cx="900" cy="590" r="40"/><circle cx="1360" cy="600" r="60"/><circle cx="1300" cy="620" r="46"/></g>' +
      // front hill
      '<path d="M0 690 C260 640 520 650 760 680 C1000 640 1220 620 1440 650 V760 H0Z" fill="#A9CF6B"/>' +
      // left foreground bushes
      bigLeaf(40, 770, -20, 1.0, "#3F7F57", "#2E6446") + bigLeaf(130, 780, 18, 0.8, "#5E9E5A", "#4B8549") +
      '<g fill="#4F9150"><circle cx="300" cy="760" r="70"/><circle cx="400" cy="770" r="50"/></g>' +
      stone(640, 700, 1.1) + stone(720, 716, 0.6) +
      tuft(560, 720, 1) + tuft(1040, 700, 0.9) + tuft(220, 700, 0.8) + tuft(1210, 690, 0.8) +
      stem(470, 712, 44) + daisy(470, 712, 1.4, "#C6A9E8", "#FFFFFF") +
      stem(960, 650, 50) + daisy(960, 650, 1.5, "#FFFFFF", "#F2C14E") +
      stem(1290, 560, 60) + daisy(1290, 560, 1.4, "#C6A9E8", "#FFFFFF") +
      stem(1330, 660, 50) + daisy(1330, 660, 1.6, "#FFFFFF", "#F2C14E") +
      stem(370, 730, 40) + daisy(370, 730, 1.2, "#FFFFFF", "#F2C14E") +
      "</svg>"
    );
  }

  /** Garden backdrop for the My Garden view. viewBox 1000×420. */
  function renderGardenScene() {
    return (
      '<svg class="garden-scene" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' +
      '<rect width="1000" height="420" fill="#F3EFE3"/>' +
      '<path d="M560 300 Q520 200 620 180 Q660 110 760 130 Q840 90 900 150 Q980 160 980 260 V300Z" fill="#E6DFF2"/>' +
      cloud(90, 50, 0.7) + cloud(640, 40, 0.55) +
      '<path d="M0 290 C200 250 380 260 520 275 C700 250 860 240 1000 260 V420 H0Z" fill="#8FBF55"/>' +
      '<g fill="#4F9150"><circle cx="60" cy="280" r="40"/><circle cx="120" cy="290" r="30"/><circle cx="940" cy="262" r="44"/></g>' +
      '<path d="M0 330 C240 300 500 310 1000 315 V420 H0Z" fill="#A9CF6B"/>' +
      '<path d="M420 420 C450 380 520 350 600 330" stroke="#E8D9BF" stroke-width="34" fill="none" stroke-linecap="round"/>' +
      stone(820, 370, 0.7) + stone(120, 380, 0.55) +
      tuft(300, 400, 0.8) + tuft(700, 390, 0.8) + tuft(900, 400, 0.7) +
      daisy(240, 360, 1, "#FFFFFF", "#F2C14E") + daisy(760, 350, 1, "#C6A9E8", "#FFFFFF") + daisy(960, 380, 0.9, "#FFFFFF", "#F2C14E") +
      "</svg>"
    );
  }

  function renderWateringCan() {
    return (
      '<svg viewBox="0 0 160 120" aria-hidden="true" focusable="false">' +
      '<path d="M40 40 H112 Q120 40 120 48 V100 Q120 110 110 110 H42 Q32 110 32 100 V48 Q32 40 40 40Z" fill="#6E9E79"/>' +
      '<path d="M120 60 L150 32 L156 40 L126 78Z" fill="#6E9E79"/>' +
      '<rect x="144" y="24" width="16" height="10" rx="5" transform="rotate(-42 152 29)" fill="#5A8866"/>' +
      '<path d="M34 52 Q8 52 8 74 Q8 98 32 98" stroke="#5A8866" stroke-width="10" fill="none" stroke-linecap="round"/>' +
      '<rect x="44" y="32" width="64" height="12" rx="6" fill="#5A8866"/>' +
      '<path d="M76 92 V70 M76 74 Q64 60 58 66 Q62 78 76 78 M76 72 Q88 58 94 64 Q90 76 76 76" stroke="#F8F5EC" stroke-width="5" fill="#F8F5EC" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  /* ---------- Logo ---------- */
  function renderLogoMark() {
    return (
      '<svg class="logo-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<path d="M24 44 C23 34 24 26 25 20" stroke="#305D4C" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M25 22 C20 8 6 6 3 14 C2 22 14 28 25 22Z" fill="#6DA740"/>' +
      '<path d="M25 20 C28 6 42 4 45 12 C46 20 36 26 25 20Z" fill="#8FC44C"/>' +
      "</svg>"
    );
  }

  /* ---------- Icons (stroke, 24×24, currentColor) ---------- */
  var ICONS = {
    home: '<path d="M4 11 12 4l8 7"/><path d="M6 10v9a1 1 0 0 0 1 1h3v-5h4v5h3a1 1 0 0 0 1-1v-9"/>',
    garden: '<path d="M12 21v-9"/><path d="M12 13c0-4-3-6-7-6 0 4 3 6 7 6Z"/><path d="M12 11c0-4 3-6 7-6 0 4-3 6-7 6Z"/>',
    journal: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="M14 6l4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    chevronLeft: '<path d="M15 5l-7 7 7 7"/>',
    chevronRight: '<path d="M9 5l7 7-7 7"/>',
    laptop: '<rect x="5" y="5" width="14" height="10" rx="2"/><path d="M3 19h18"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/>',
    leaf: '<path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14Z"/><path d="M5 19l8-8"/>',
    people: '<circle cx="9" cy="9" r="3"/><circle cx="17" cy="10" r="2.5"/><path d="M3 20c.5-3.5 3-5 6-5s5.5 1.5 6 5M15 15c2.5 0 4.5 1.5 5 4"/>',
    sprout: '<path d="M12 21v-7"/><path d="M12 14c-4 0-6-2-6-6 4 0 6 2 6 6ZM12 12c0-4 2-6 6-6 0 4-2 6-6 6Z"/>',
    sparkle: '<path d="M12 3c.8 4.5 2 6 6 7-4 1-5.2 2.5-6 7-.8-4.5-2-6-6-7 4-1 5.2-2.5 6-7Z"/>',
    shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z"/><path d="M9 12l2 2 4-4"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  };

  function icon(name, cls) {
    return (
      '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      (ICONS[name] || "") +
      "</svg>"
    );
  }

  /* Small filled leaf for calendar / week markers */
  function leafMark() {
    return (
      '<svg class="leaf-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M12 21v-6" stroke="#4E8B4A" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M12 15c0-5-3-8-8-8 0 5 3 8 8 8Z" fill="#6DA740"/>' +
      '<path d="M12 14c0-5 3-8 8-8 0 5-3 8-8 8Z" fill="#8FC44C"/>' +
      "</svg>"
    );
  }

  /* Mood faces. mouth: smile | grin | flat | frown | sad */
  function moodFace(fill, mouth) {
    var m = {
      grin: '<path d="M8 13.5 Q12 18.5 16 13.5Z" fill="#2F3B34"/>',
      smile: '<path d="M8.5 14 Q12 17 15.5 14" fill="none" stroke="#2F3B34" stroke-width="1.8" stroke-linecap="round"/>',
      flat: '<path d="M9 15h6" stroke="#2F3B34" stroke-width="1.8" stroke-linecap="round"/>',
      frown: '<path d="M8.5 16 Q12 13 15.5 16" fill="none" stroke="#2F3B34" stroke-width="1.8" stroke-linecap="round"/>',
      sad: '<path d="M8.5 16.5 Q12 12.5 15.5 16.5" fill="none" stroke="#2F3B34" stroke-width="1.8" stroke-linecap="round"/><path d="M16.5 10.5 q.8 1.6 0 2.2 q-.8-.6 0-2.2Z" fill="#7FA7D9"/>',
    }[mouth];
    return (
      '<svg class="mood-face" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<circle cx="12" cy="12" r="11" fill="' + fill + '"/>' +
      '<circle cx="8.8" cy="9.8" r="1.3" fill="#2F3B34"/><circle cx="15.2" cy="9.8" r="1.3" fill="#2F3B34"/>' +
      m +
      "</svg>"
    );
  }

  window.RootedArt = {
    STAGES: STAGES,
    renderPlant: renderPlant,
    renderHeroScene: renderHeroScene,
    renderGardenScene: renderGardenScene,
    renderWateringCan: renderWateringCan,
    renderLogoMark: renderLogoMark,
    icon: icon,
    leafMark: leafMark,
    moodFace: moodFace,
  };
})();
