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

  /* Classic Sprout pot: the exact pot from the Flower plant art (flower/stage_*.svg),
     scaled 1.05× and positioned so its soil sits where the sprout grows (200, 273).
     Gradient ids are prefixed so they don't clash with other SVGs on the page. */
  var POT_DEFS =
    '<linearGradient id="cpPot" x1="0" y1="0" x2="1" y2=".95"><stop stop-color="#F9B579"/><stop offset=".52" stop-color="#E88B52"/><stop offset="1" stop-color="#BD6038"/></linearGradient>' +
    '<linearGradient id="cpRim" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFBD82"/><stop offset=".7" stop-color="#ED8D55"/><stop offset="1" stop-color="#CE6C44"/></linearGradient>';

  function pot(face) {
    var out =
      '<defs>' + POT_DEFS + '</defs>' +
      '<g data-part="pot" transform="translate(200 273) scale(1.05) translate(-256 -346)">' +
      '<ellipse cx="256" cy="454" rx="130" ry="15" fill="#70572B" opacity=".15"/>' +
      '<path d="M168 360 L344 360 L329 436 Q324 451 306 454 L208 454 Q190 449 185 433 Z" fill="url(#cpPot)"/>' +
      '<path d="M326 385 L341 373 L328 434 Q322 451 305 453 L290 453 Q315 430 326 385Z" fill="#A7462C" opacity=".31"/>' +
      '<path d="M188 390 L194 438 Q199 446 220 448 L210 450 Q190 443 188 430 Z" fill="#FBC08D" opacity=".57"/>' +
      '<rect x="157" y="347" width="198" height="40" rx="20" fill="url(#cpRim)"/>' +
      '<ellipse cx="256" cy="348" rx="97" ry="18" fill="#FFAD76"/>' +
      '<g data-part="soil"><ellipse cx="256" cy="346" rx="84" ry="12" fill="#6D3E2B"/>' +
      '<ellipse cx="256" cy="347" rx="71" ry="8" fill="#875238" opacity=".72"/></g>' +
      '<rect x="181" y="369" width="76" height="11" rx="6" fill="#FFD1A6" opacity=".52"/>' +
      '<path d="M171 383 Q257 401 342 383" fill="none" stroke="#BE5739" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".4"/>' +
      "</g>";
    if (face) {
      // the smiley face, centred on the pot body below the rim
      out +=
        '<g data-part="face" class="face" transform="translate(0 -7)">' +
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
    // Three short strokes fanning out from the crest of the right leaf.
    // A bold burst above the plant: strokes radiate from an unseen point over the
    // right leaf, with a clear gap so they read as sparkle, not stray marks.
    var cx = 268, cy = (top || 186) - 58;
    var out = '<g class="rays" data-part="rays" stroke="' + C.ray + '" stroke-width="13" stroke-linecap="round">';
    [-126, -90, -54].forEach(function (deg) {
      var a = (deg * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
      out += '<path d="M' + (cx + cos * 46).toFixed(1) + " " + (cy + sin * 46).toFixed(1) +
        " L" + (cx + cos * 82).toFixed(1) + " " + (cy + sin * 82).toFixed(1) + '"/>';
    });
    return out + "</g>";
  }

  /* ---------- Plant species (art from 07_Complete_Assets) ----------
   * `classic` is the hand-coded animated sprout above. The others load the
   * kit's SVGs from assets/plants/<id>/stage_<1-5>.svg.
   * frame: [x, width, bottom] of the crop box in the SVG's 512×512 space.
   * tops: top edge of the drawing at each stage (measured), used to trim empty sky.
   * unlock: lifetime days with wins needed before this species can be chosen.
   */
  var POT = [116, 280, 480];
  var GROUND = [82, 348, 478];
  var SPECIES = {
    classic: { name: "Classic Sprout", desc: "The original Rooted sprout in a smiling pot.", unlock: 0 },
    flower: { name: "Flower", desc: "A purple flower that unfurls into a friendly bloom.", unlock: 0, frame: POT, tops: [312, 233, 222, 135, 68] },
    succulent: { name: "Succulent", desc: "Round layered leaves that form a lush rosette.", unlock: 0, frame: POT, tops: [301, 284, 274, 267, 254] },
    monstera: { name: "Monstera", desc: "A bold, leafy tropical plant.", unlock: 0, frame: [88, 336, 480], tops: [312, 247, 189, 133, 85] },
    cactus: { name: "Cactus", desc: "A friendly round cactus with a little pink flower.", unlock: 0, frame: POT, tops: [312, 287, 250, 212, 149] },
    sunflower: { name: "Sunflower", desc: "A tall, cheerful sunflower with a golden bloom.", unlock: 7, frame: POT, tops: [312, 233, 222, 135, 66] },
    lavender_bush: { name: "Lavender Bush", desc: "A compact shrub with purple flower spikes.", unlock: 30, frame: POT, tops: [303, 265, 237, 191, 174] },
    berry_bush: { name: "Berry Bush", desc: "A bushy plant that slowly grows purple berries.", unlock: 30, frame: POT, tops: [273, 261, 262, 255, 249] },
    peach_tree: { name: "Peach Tree", desc: "A little flowering tree with peach-colored fruit.", unlock: 60, frame: POT, tops: [273, 243, 207, 194, 188] },
    apple_tree: { name: "Apple Tree", desc: "A small tree with a round canopy and red apples.", unlock: 60, frame: POT, tops: [273, 243, 207, 194, 188] },
  };
  var SPECIES_ORDER = ["classic", "flower", "succulent", "monstera", "cactus", "sunflower", "lavender_bush", "berry_bush", "peach_tree", "apple_tree"];

  function renderSpecies(id, stage, opts) {
    var sp = SPECIES[id];
    var f = sp.frame;
    // crop:false keeps one frame height for every stage so rows of plants line up
    var top = (opts.crop === false ? Math.min.apply(null, sp.tops) : sp.tops[stage]) - 16;
    var h = f[2] - top;
    var origin = "256px " + (f[2] - 18) + "px";
    var label = opts.label || "A " + sp.name.toLowerCase() + " at the " + STAGES[stage].label.toLowerCase() + " stage";
    return (
      '<svg class="plant-svg plant-species" viewBox="' + f[0] + " " + top + " " + f[1] + " " + h + '" role="img" aria-label="' + label + '" data-stage="' + STAGES[stage].key + '" data-species="' + id + '">' +
      '<g class="plant-root" style="transform-origin:' + origin + '"><g class="greens" style="transform-origin:' + origin + '">' +
      '<image href="assets/plants/' + id + "/stage_" + (stage + 1) + '.svg?v=4" x="0" y="0" width="512" height="512"/>' +
      "</g></g></svg>"
    );
  }

  /**
   * Draw a plant at a growth stage (0–4).
   * opts: { species: "classic", face: true, rays: false, crop: true, label: "…" }
   */
  function renderPlant(stage, opts) {
    opts = opts || {};
    stage = Math.max(0, Math.min(4, stage | 0));
    if (opts.species && opts.species !== "classic" && SPECIES[opts.species]) return renderSpecies(opts.species, stage, opts);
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
    var minY = opts.rays || opts.crop === false ? 0 : [190, 50, 20, 0, 0][stage];
    return (
      '<svg class="plant-svg" viewBox="60 ' + minY + " 280 " + (406 - minY) + '" role="img" aria-label="' + label + '" data-stage="' + s.key + '">' +
      '<g class="plant-root">' +
      '<g class="greens">' + greens + "</g>" +
      '<g class="pot-group">' + pot(face) + "</g>" +
      "</g>" +
      (opts.rays ? rays(s.top) : "") +
      "</svg>"
    );
  }

  /* ---------- Scenery (kept behind content, decorative only) ---------- */

  /* The outer <g class="cloud"> is what drifts (CSS animation); the inner one places it. */
  function cloud(x, y, s, cls) {
    return (
      '<g class="cloud' + (cls ? " " + cls : "") + '"><g transform="translate(' + x + " " + y + ") scale(" + s + ')">' +
      '<path d="M0 60 Q0 30 32 30 Q40 0 76 4 Q104 -14 130 14 Q168 12 170 44 Q190 50 186 64 Q182 76 160 76 H14 Q0 76 0 60Z" fill="#FFFFFF"/>' +
      '<path d="M14 76 H160 Q182 76 186 64 Q150 70 120 64 Q80 74 40 66 Q18 64 4 62 Q4 76 14 76Z" fill="#ECE7F4"/>' +
      "</g></g>"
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
      cloud(800, 120, 1.05, "cloud-wide cloud-a") + cloud(1240, 210, 0.75, "cloud-b") + cloud(120, 90, 0.5, "cloud-c") +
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

  /* A glossy, rounded bush: gradient sphere, soft contact shadow, shine on the upper left. */
  function glossyBush(cx, cy, r) {
    return (
      '<ellipse cx="' + cx + '" cy="' + (cy + r * 0.82) + '" rx="' + r * 0.95 + '" ry="' + r * 0.22 + '" fill="#2F5A30" opacity=".22"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#gs-bush)"/>' +
      '<ellipse cx="' + (cx - r * 0.32) + '" cy="' + (cy - r * 0.42) + '" rx="' + r * 0.36 + '" ry="' + r * 0.2 + '" transform="rotate(-28 ' + (cx - r * 0.32) + " " + (cy - r * 0.42) + ')" fill="#E4F7B8" opacity=".55"/>' +
      '<ellipse cx="' + (cx - r * 0.5) + '" cy="' + (cy - r * 0.08) + '" rx="' + r * 0.08 + '" ry="' + r * 0.08 + '" fill="#E4F7B8" opacity=".5"/>'
    );
  }

  /** Garden backdrop for the My Garden view. viewBox 1000×420.
   *  Shaded to match the glossy plant art: gradients for depth, light rims along each
   *  hill crest, shine on the round shapes, and soft shadows where things meet the ground. */
  function renderGardenScene() {
    var defs =
      "<defs>" +
      '<linearGradient id="gs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FCF9F1"/><stop offset="1" stop-color="#EFE9D8"/></linearGradient>' +
      '<radialGradient id="gs-sun" cx="0.86" cy="0.1" r="0.45"><stop offset="0" stop-color="#FFF2BF" stop-opacity=".95"/><stop offset=".5" stop-color="#FFF6D8" stop-opacity=".45"/><stop offset="1" stop-color="#FFF6D8" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="gs-lav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1ECFA"/><stop offset=".6" stop-color="#E2DAF3"/><stop offset="1" stop-color="#CFC4EA"/></linearGradient>' +
      '<linearGradient id="gs-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9D669"/><stop offset=".55" stop-color="#8CC055"/><stop offset="1" stop-color="#6FA645"/></linearGradient>' +
      '<linearGradient id="gs-front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C3E383"/><stop offset=".45" stop-color="#A6D068"/><stop offset="1" stop-color="#86B852"/></linearGradient>' +
      '<radialGradient id="gs-bush" cx="0.36" cy="0.3" r="0.75"><stop offset="0" stop-color="#8ACB6C"/><stop offset=".55" stop-color="#5A9F52"/><stop offset="1" stop-color="#3B7A44"/></radialGradient>' +
      '<linearGradient id="gs-path" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4EAD3"/><stop offset="1" stop-color="#DCC8A3"/></linearGradient>' +
      "</defs>";
    return (
      '<svg class="garden-scene" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' +
      defs +
      // sky with a warm sun glow in the top right
      '<rect width="1000" height="420" fill="url(#gs-sky)"/>' +
      '<rect width="1000" height="420" fill="url(#gs-sun)"/>' +
      // lavender hills: gradient body, soft shine along the top lobes, shade at the base
      '<path d="M560 300 Q520 200 620 180 Q660 110 760 130 Q840 90 900 150 Q980 160 980 260 V300Z" fill="url(#gs-lav)"/>' +
      '<path d="M600 190 Q640 140 700 134 M790 118 Q840 104 880 138" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" fill="none" opacity=".6"/>' +
      '<path d="M560 300 Q600 280 700 286 Q820 276 980 284 V300Z" fill="#B9ACDC" opacity=".45"/>' +
      cloud(90, 50, 0.7) + cloud(640, 40, 0.55) +
      // back hill: gradient, bright rim along the crest
      '<path d="M0 290 C200 250 380 260 520 275 C700 250 860 240 1000 260 V420 H0Z" fill="url(#gs-back)"/>' +
      '<path d="M8 287 C200 249 380 259 520 274 C700 249 860 239 992 258" stroke="#D6F09A" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/>' +
      // round bushes on the back hill
      glossyBush(60, 280, 40) + glossyBush(120, 292, 30) + glossyBush(940, 262, 44) +
      glossyBush(318, 268, 24) + glossyBush(356, 276, 17) + glossyBush(792, 262, 28) + glossyBush(834, 270, 19) +
      // the front hill casts a soft shadow onto the back hill
      '<path d="M0 322 C240 292 500 302 1000 307 V330 C500 324 240 316 0 342Z" fill="#4E8A3E" opacity=".28"/>' +
      // front hill: gradient, crest rim, a few light grass strokes
      '<path d="M0 330 C240 300 500 310 1000 315 V420 H0Z" fill="url(#gs-front)"/>' +
      '<path d="M10 328 C240 299 500 309 990 314" stroke="#E6F7B4" stroke-width="5" stroke-linecap="round" fill="none" opacity=".9"/>' +
      '<g stroke="#D3EE97" stroke-width="3" stroke-linecap="round" opacity=".7">' +
      '<path d="M90 360 l6 -8"/><path d="M180 352 l5 -9"/><path d="M360 372 l6 -8"/><path d="M560 350 l5 -8"/><path d="M640 372 l6 -9"/><path d="M860 360 l5 -8"/>' +
      "</g>" +
      // path: shaded edge underneath, gradient surface, highlight down the middle
      '<path d="M424 424 C454 384 524 354 604 334" stroke="#BCA57E" stroke-width="38" fill="none" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M420 420 C450 380 520 350 600 330" stroke="url(#gs-path)" stroke-width="34" fill="none" stroke-linecap="round"/>' +
      '<path d="M432 410 C460 376 524 350 590 334" stroke="#FFF8E6" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>' +
      // stones and flowers with contact shadows
      '<ellipse cx="847" cy="397" rx="30" ry="5" fill="#2F3B34" opacity=".14"/>' + stone(820, 370, 0.7) +
      '<ellipse cx="141" cy="401" rx="24" ry="4.5" fill="#2F3B34" opacity=".14"/>' + stone(120, 380, 0.55) +
      tuft(300, 400, 0.8) + tuft(700, 390, 0.8) + tuft(900, 400, 0.7) +
      '<ellipse cx="240" cy="378" rx="14" ry="3" fill="#2F3B34" opacity=".12"/>' + daisy(240, 360, 1, "#FFFFFF", "#F2C14E") +
      '<ellipse cx="760" cy="368" rx="14" ry="3" fill="#2F3B34" opacity=".12"/>' + daisy(760, 350, 1, "#C6A9E8", "#FFFFFF") +
      '<ellipse cx="960" cy="397" rx="12" ry="3" fill="#2F3B34" opacity=".12"/>' + daisy(960, 380, 0.9, "#FFFFFF", "#F2C14E") +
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
    SPECIES: SPECIES,
    SPECIES_ORDER: SPECIES_ORDER,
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
