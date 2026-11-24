/* Rooted app — core (storage, growth rules, router, helpers) + Home dashboard.
 * Journal, Garden and Profile views live in views.js and register themselves.
 *
 * Storage: no accounts. Everything is kept in this browser's localStorage; backups
 * (export/restore) move a garden between devices, and persistent storage is requested.
 * Growth rule: a plant grows by the number of *different days* with at least one
 * win — not by how many wins you log — so there's no reason to pile on entries.
 * Missed days and edits never shrink a plant; deleting wins can move it back a stage.
 */
(function () {
  "use strict";

  const Art = window.RootedArt;
  const icon = Art.icon;
  const KEY = "rooted:v1";

  /* Days with wins needed to reach each stage: Seed, Sprout, Growing, Thriving, Blooming */
  const THRESHOLDS = [0, 1, 3, 6, 10];

  const CATEGORIES = [
    { key: "academics", label: "Academics / Work", icon: "laptop", tint: "#E8E3F4", ink: "#4F4282" },
    { key: "selfcare", label: "Self-Care", icon: "heart", tint: "#F7E2D7", ink: "#8A4E36" },
    { key: "wellness", label: "Health & Wellness", icon: "leaf", tint: "#E1ECDA", ink: "#2F5D3A" },
    { key: "relationships", label: "Relationships", icon: "people", tint: "#F1E4EE", ink: "#7A3F67" },
    { key: "growth", label: "Personal Growth", icon: "sprout", tint: "#E6EFD2", ink: "#40632A" },
    { key: "responsibilities", label: "Responsibilities", icon: "sparkle", tint: "#F7EFCF", ink: "#6F5512" },
  ];
  const MOODS = [
    { key: "great", label: "Great", fill: "#CFC6EA", mouth: "grin" },
    { key: "good", label: "Good", fill: "#B9D99A", mouth: "smile" },
    { key: "okay", label: "Okay", fill: "#F5D46A", mouth: "flat" },
    { key: "low", label: "Low", fill: "#EFA98A", mouth: "frown" },
    { key: "rough", label: "Rough", fill: "#B9AEDB", mouth: "sad" },
  ];
  const CHEERS = ["Another little win!", "Look at you grow!", "Every little win counts.", "That counts. Truly.", "Noticed and celebrated."];
  const STAGE_UP = [
    "",
    "Your seed sprouted!",
    "New leaves! Your plant is growing.",
    "Your plant is thriving!",
    "It bloomed! Look at you grow.",
  ];

  /* ---------------- Utilities ---------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const pad = (n) => String(n).padStart(2, "0");
  const dayKey = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const entryDay = (e) => dayKey(new Date(e.createdAt));
  const parseDay = (k) => {
    const [y, m, d] = k.split("-").map(Number);
    return new Date(y, m - 1, d);
  };
  const fmtLong = (d) => d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const fmtShort = (d) => d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  const fmtTime = (d) => d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const catByKey = (k) => CATEGORIES.find((c) => c.key === k) || null;
  const moodByKey = (k) => MOODS.find((m) => m.key === k) || null;
  const byNewest = (a, b) => (a.createdAt < b.createdAt ? 1 : -1);

  /* ---------------- State ---------------- */
  function fresh() {
    return { version: 1, profile: null, plants: [], currentPlantId: null, entries: [], moods: {}, prefs: { motion: "system" }, lastVisit: null };
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.version === 1) return Object.assign(fresh(), s);
    } catch (e) { /* ignore broken data */ }
    return fresh();
  }
  const state = load();
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      toast("Couldn't save. Your browser storage may be full or turned off.");
    }
  }
  /* ---------------- Backups (export / restore) ----------------
   * Rooted has no accounts, so a backup file is how a garden moves to a new device.
   * Restoring validates everything: the file may be old, edited, or not a Rooted file. */
  const BACKUP_REMIND_DAYS = 21;
  const isDateStr = (v) => typeof v === "string" && v.length < 40 && !isNaN(Date.parse(v));
  const isDayKey = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const clip = (v, n) => String(v == null ? "" : v).trim().slice(0, n);

  function exportBackup() {
    state.prefs.lastBackupAt = new Date().toISOString();
    save();
    const data = Object.assign({ app: "rooted", exportedAt: state.prefs.lastBackupAt }, state);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `rooted-backup-${dayKey(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /** Turn untrusted backup JSON into a clean state object, or throw a friendly message. */
  function sanitizeBackup(raw) {
    if (!raw || typeof raw !== "object" || raw.version !== 1 || !Array.isArray(raw.plants) || !Array.isArray(raw.entries))
      throw new Error("This doesn't look like a Rooted backup file.");
    const plants = [];
    const seen = new Set();
    for (const p of raw.plants.slice(0, 500)) {
      if (!p || typeof p.id !== "string" || !p.id || p.id.length > 40 || seen.has(p.id)) continue;
      seen.add(p.id);
      plants.push({
        id: p.id,
        name: clip(p.name, 24) || "Sprouty",
        species: Art.SPECIES[p.species] ? p.species : "classic",
        startedAt: isDateStr(p.startedAt) ? p.startedAt : new Date().toISOString(),
        bloomedAt: isDateStr(p.bloomedAt) ? p.bloomedAt : null,
        stage: Math.max(0, Math.min(4, parseInt(p.stage, 10) || 0)),
      });
    }
    if (!plants.length) throw new Error("This backup doesn't contain a plant.");
    const entries = [];
    for (const e of raw.entries.slice(0, 50000)) {
      if (!e || !seen.has(e.plantId) || !isDateStr(e.createdAt)) continue;
      const text = clip(e.text, 280);
      if (!text) continue;
      entries.push({
        id: typeof e.id === "string" && e.id.length <= 40 ? e.id : uid(),
        text,
        category: catByKey(e.category) ? e.category : null,
        createdAt: e.createdAt,
        plantId: e.plantId,
        ...(isDateStr(e.updatedAt) ? { updatedAt: e.updatedAt } : {}),
      });
    }
    const moods = {};
    if (raw.moods && typeof raw.moods === "object")
      for (const [k, v] of Object.entries(raw.moods)) if (isDayKey(k) && moodByKey(v)) moods[k] = v;
    let current = plants.find((p) => p.id === raw.currentPlantId && !p.bloomedAt) || plants.filter((p) => !p.bloomedAt).pop();
    if (!current) {
      current = { id: uid(), name: "Bud", species: "classic", startedAt: new Date().toISOString(), bloomedAt: null, stage: 0 };
      plants.push(current);
    }
    const motion = raw.prefs && ["system", "reduce", "full"].includes(raw.prefs.motion) ? raw.prefs.motion : "system";
    return {
      version: 1,
      profile: { name: clip(raw.profile && raw.profile.name, 30), createdAt: isDateStr(raw.profile && raw.profile.createdAt) ? raw.profile.createdAt : new Date().toISOString() },
      plants,
      currentPlantId: current.id,
      entries,
      moods,
      prefs: { motion, lastBackupAt: new Date().toISOString() },
      lastVisit: dayKey(new Date()),
    };
  }

  /** Let the person pick a backup file, show what's in it, and restore on confirmation. */
  function restoreBackup() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) { toast("That file is too large to be a Rooted backup."); return; }
      file.text().then((txt) => {
        let clean;
        try { clean = sanitizeBackup(JSON.parse(txt)); }
        catch (err) { toast(err instanceof SyntaxError ? "That file couldn't be read as a backup." : err.message); return; }
        const n = clean.entries.length, pl = clean.plants.length;
        const had = state.profile && (state.entries.length || state.plants.length > 1);
        confirmModal(
          {
            title: "Restore this garden?",
            body: `This backup has <strong>${n} win${n === 1 ? "" : "s"}</strong> and <strong>${pl} plant${pl === 1 ? "" : "s"}</strong>.` +
              (had ? " Restoring replaces the garden currently on this device." : ""),
            confirm: "Restore garden",
            danger: !!had,
          },
          () => {
            Object.assign(state, fresh(), clean);
            save();
            applyMotion();
            requestPersistence();
            location.hash = "#/home";
            route(true);
            toast("Your garden is back. Welcome home.");
          }
        );
      });
    });
    input.click();
  }

  /** Gentle reminder: after the first bloom or a week of wins, then every few weeks. */
  function backupDue() {
    if (!state.profile || !state.entries.length) return false;
    const now = Date.now();
    const p = state.prefs;
    if (p.backupSnoozeUntil && now < Date.parse(p.backupSnoozeUntil)) return false;
    if (!p.lastBackupAt) {
      const bloomed = state.plants.some((pl) => pl.stage >= 4);
      return bloomed || new Set(state.entries.map(entryDay)).size >= 7;
    }
    const since = Date.parse(p.lastBackupAt);
    const newWins = state.entries.some((e) => Date.parse(e.createdAt) > since);
    return newWins && now - since > BACKUP_REMIND_DAYS * 86400000;
  }
  function snoozeBackup() {
    state.prefs.backupSnoozeUntil = new Date(Date.now() + BACKUP_REMIND_DAYS * 86400000).toISOString();
    save();
  }

  /* Ask the browser not to auto-clear Rooted's storage (Safari otherwise may after ~7 idle days). */
  function requestPersistence() {
    if (!navigator.storage || !navigator.storage.persist) return Promise.resolve(false);
    return navigator.storage.persisted().then((yes) => yes || navigator.storage.persist()).catch(() => false);
  }

  function resetAll() {
    localStorage.removeItem(KEY);
    Object.assign(state, fresh());
  }

  /* ---------------- Plants & growth ---------------- */
  const currentPlant = () => state.plants.find((p) => p.id === state.currentPlantId) || null;
  const plantEntries = (p) => state.entries.filter((e) => e.plantId === p.id);
  const winDays = (p) => new Set(plantEntries(p).map(entryDay)).size;
  function stageForDays(days) {
    let s = 0;
    THRESHOLDS.forEach((t, i) => { if (days >= t) s = i; });
    return s;
  }
  /* A growing plant's stage always matches its days with wins, so deleting wins can move
     it back a stage. Missed days never do (days with wins only go up by adding wins), and
     plants already moved to the garden keep their bloom. */
  function computeStage(p) {
    if (p.bloomedAt) return p.stage;
    return stageForDays(winDays(p));
  }
  function syncStage(p) {
    p.stage = computeStage(p);
    return p.stage;
  }
  function newPlant(name, species) {
    const p = { id: uid(), name: name || "Sprouty", species: species || "classic", startedAt: new Date().toISOString(), bloomedAt: null, stage: 0 };
    state.plants.push(p);
    state.currentPlantId = p.id;
    return p;
  }

  /* ---------------- Species & unlocks ---------------- */
  const speciesOf = (p) => (p && Art.SPECIES[p.species] ? p.species : "classic");
  const speciesName = (p) => Art.SPECIES[speciesOf(p)].name;
  // Unlocks use lifetime days with wins across every plant, so breaks never set anyone back.
  const lifetimeDays = () => new Set(state.entries.map(entryDay)).size;
  const isUnlocked = (id) => lifetimeDays() >= Art.SPECIES[id].unlock;
  const unlockedList = () => Art.SPECIES_ORDER.filter(isUnlocked);

  function plantArt(p, opts = {}) {
    const S = Art.STAGES[p.stage];
    return Art.renderPlant(p.stage, Object.assign({ species: speciesOf(p), label: `${p.name}, a ${speciesName(p).toLowerCase()} at the ${S.label.toLowerCase()} stage` }, opts));
  }

  /**
   * Radio-card picker of plant types. Locked species are shown (disabled) so people
   * can see what's ahead, with how many days with wins unlock them.
   * opts: { starterOnly, preview: stage to draw (default 4 = blooming) }
   */
  function speciesPickerHTML(name, selected, opts = {}) {
    const days = lifetimeDays();
    const list = Art.SPECIES_ORDER.filter((id) => !opts.starterOnly || Art.SPECIES[id].unlock === 0);
    return `<div class="species-grid">${list
      .map((id) => {
        const sp = Art.SPECIES[id];
        const locked = days < sp.unlock;
        const art = Art.renderPlant(opts.preview == null ? 4 : opts.preview, { species: id, crop: false, label: sp.name });
        return `<label class="species-opt${locked ? " is-locked" : ""}">
          <input type="radio" name="${name}" value="${id}"${id === selected ? " checked" : ""}${locked ? " disabled" : ""} />
          <span class="species-art">${art}${locked ? `<span class="species-lock">${icon("lock")}</span>` : ""}</span>
          <span class="species-name">${esc(sp.name)}</span>
          <span class="species-meta">${locked ? `Unlocks at ${sp.unlock} days with wins` : esc(sp.desc)}</span>
        </label>`;
      })
      .join("")}</div>`;
  }

  function changeSpecies(p, after) {
    openModal(
      `<form method="dialog" class="modal-body">
        <h2>Change ${esc(p.name)}'s plant type</h2>
        <p>Your progress stays exactly the same. Only the look changes.</p>
        <fieldset class="species-field"><legend class="visually-hidden">Plant type</legend>${speciesPickerHTML("species", speciesOf(p))}</fieldset>
        <div class="modal-actions">
          <button class="btn btn-ghost" value="cancel" formnovalidate>Cancel</button>
          <button class="btn" value="ok">Save plant type</button>
        </div>
      </form>`,
      (fd) => {
        const sp = String(fd.get("species") || "");
        if (!Art.SPECIES[sp] || !isUnlocked(sp)) return false;
        p.species = sp;
        save();
        after && after();
        toast(`${p.name} is now a ${Art.SPECIES[sp].name.toLowerCase()}.`);
      },
      { wide: true }
    );
  }

  /* ---------------- Motion preference ---------------- */
  const systemReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  function applyMotion() {
    const m = state.prefs.motion;
    if (m === "system") delete document.documentElement.dataset.motion;
    else document.documentElement.dataset.motion = m;
  }
  const motionOK = () => state.prefs.motion === "full" || (state.prefs.motion === "system" && !systemReduce.matches);

  /* ---------------- Toast & modal ---------------- */
  function toast(msg) {
    const region = $(".toast-region");
    region.replaceChildren();
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = icon("leaf") + "<span>" + esc(msg) + "</span>";
    region.appendChild(t);
    setTimeout(() => {
      t.classList.add("leaving");
      setTimeout(() => t.remove(), 260);
    }, 3200);
  }

  /**
   * Open the shared <dialog>. `html` should contain a <form method="dialog">.
   * A submit button with value="cancel" closes it; any other submit calls onSubmit(formData).
   * Return false from onSubmit to keep the dialog open.
   */
  /** Show (or clear, with no message) an inline error under a field. Returns false so
   *  callers can `return fieldError(...)` to stop a submit. */
  function fieldError(input, msg) {
    if (!input) return false;
    const errId = (input.id || "field") + "-error";
    let p = document.getElementById(errId);
    if (!msg) {
      if (p) p.remove();
      input.removeAttribute("aria-invalid");
      if (input.getAttribute("aria-describedby") === errId) input.removeAttribute("aria-describedby");
      return true;
    }
    if (!p) {
      p = document.createElement("p");
      p.id = errId;
      p.className = "field-error";
      p.setAttribute("role", "alert");
      input.insertAdjacentElement("afterend", p);
    }
    p.textContent = msg;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", errId);
    input.addEventListener("input", () => fieldError(input, null), { once: true });
    input.focus();
    return false;
  }

  function openModal(html, onSubmit, opts = {}) {
    const modal = $("#modal");
    const opener = document.activeElement;
    modal.classList.toggle("modal-wide", !!opts.wide);
    modal.innerHTML = html;
    const form = $("form", modal);
    form.noValidate = true;
    form.addEventListener("submit", (e) => {
      const action = e.submitter && e.submitter.value;
      if (action === "cancel") return;
      e.preventDefault();
      if (onSubmit(new FormData(form), action) !== false) modal.close();
    });
    modal.addEventListener("close", () => { if (opener && opener.focus) opener.focus(); }, { once: true });
    modal.showModal();
    const first = $("input:not([type=radio]), textarea, select", modal) || $("input:checked", modal);
    if (first) { first.focus(); if (first.select) first.select(); }
  }

  function confirmModal({ title, body, confirm, danger }, onYes) {
    openModal(
      `<form method="dialog" class="modal-body">
        <h2>${esc(title)}</h2>
        <p>${body}</p>
        <div class="modal-actions">
          <button class="btn btn-ghost" value="cancel">Cancel</button>
          <button class="btn ${danger ? "btn-danger" : ""}" value="ok">${esc(confirm)}</button>
        </div>
      </form>`,
      () => { onYes(); }
    );
  }

  /* ---------------- Shared fragments ---------------- */
  function categoryOptions(selected) {
    return (
      '<option value="">Category (optional)</option>' +
      CATEGORIES.map((c) => `<option value="${c.key}"${c.key === selected ? " selected" : ""}>${esc(c.label)}</option>`).join("")
    );
  }
  function catIcon(cat) {
    const c = catByKey(cat);
    const style = c ? `background:${c.tint};color:${c.ink}` : "background:var(--sage-soft);color:var(--forest)";
    return `<span class="win-icon" style="${style}">${icon(c ? c.icon : "leaf")}</span>`;
  }
  function catPill(cat) {
    const c = catByKey(cat);
    return c ? `<span class="pill" style="background:${c.tint};color:${c.ink}">${esc(c.label)}</span>` : "";
  }

  /* Celebration: squash-and-stretch + sparkles around the plant */
  function celebrate(stageEl, grew) {
    if (!motionOK()) return;
    const root = $(".plant-root", stageEl);
    if (root) {
      root.animate(
        [
          { transform: "scale(1,1)" },
          { transform: "scale(1.05,0.93)", offset: 0.22 },
          { transform: "scale(0.97,1.05)", offset: 0.55 },
          { transform: "scale(1.01,0.99)", offset: 0.8 },
          { transform: "scale(1,1)" },
        ],
        { duration: grew ? 760 : 620, easing: "ease-out" }
      );
    }
    const burst = document.createElement("div");
    burst.className = "burst";
    burst.setAttribute("aria-hidden", "true");
    const n = grew ? 10 : 7;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = i % 3 === 0 ? "bit bit-leaf" : "bit";
      const a = (-90 + (i - (n - 1) / 2) * (150 / n)) * (Math.PI / 180);
      const d = 90 + Math.random() * 60;
      s.style.setProperty("--x", Math.cos(a) * d + "px");
      s.style.setProperty("--y", Math.sin(a) * d + "px");
      s.style.animationDelay = i * 18 + "ms";
      burst.appendChild(s);
    }
    stageEl.appendChild(burst);
    setTimeout(() => burst.remove(), 1100);
  }

  /* ---------------- Router ---------------- */
  const VIEWS = {};
  const TITLES = { home: "Home", garden: "My Garden", journal: "Growth Journal", profile: "Profile" };
  let welcomeBack = false;

  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [name, query] = raw.split("?");
    const params = new URLSearchParams(query || "");
    return { name: name || "home", params };
  }

  function route(focus) {
    const view = $("#view");
    if (!state.profile || !currentPlant()) {
      setNav(null);
      renderOnboarding(view);
      return;
    }
    let { name, params } = parseHash();
    if (!VIEWS[name]) name = "home";
    setNav(name);
    document.title = "Rooted — " + TITLES[name];
    view.dataset.view = name;
    VIEWS[name](view, params);
    if (focus) {
      window.scrollTo(0, 0);
      view.focus({ preventScroll: true });
    }
  }

  function setNav(name) {
    $(".app-nav").hidden = !name;
    $$(".app-nav a").forEach((a) => {
      if (a.dataset.route === name) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  /* ---------------- Onboarding: Meet your plant ---------------- */
  function renderOnboarding(view) {
    document.title = "Rooted — Meet your plant";
    view.dataset.view = "onboarding";
    view.innerHTML = `
      <section class="onboard card" aria-labelledby="ob-title">
        <figure class="onboard-art">
          <div id="obPreview">${Art.renderPlant(4, { species: "flower" })}</div>
          <figcaption id="obCaption">Your flower, fully bloomed</figcaption>
        </figure>
        <form id="obForm" class="onboard-form" novalidate>
          <p class="eyebrow">Welcome to Rooted</p>
          <h1 id="ob-title">Meet your plant.</h1>
          <p class="onboard-lead">Every plant starts as a seed. Each day you add a win, it grows a little. Miss a day? It'll wait for you.</p>
          <div class="field">
            <label class="field-label" for="obName">What should we call you? <span class="optional">(optional)</span></label>
            <input class="input" id="obName" name="name" autocomplete="given-name" maxlength="30" />
          </div>
          <div class="field">
            <label class="field-label" for="obPlant">Name your plant</label>
            <input class="input" id="obPlant" name="plant" value="Sprouty" maxlength="24" required />
          </div>
          <fieldset class="species-field">
            <legend class="field-label">Choose your plant</legend>
            <p class="field-hint">They all grow at the same pace. You can change it later, and more plants unlock as you go.</p>
            ${speciesPickerHTML("species", "flower", { starterOnly: true })}
          </fieldset>
          <p class="privacy-line">${icon("lock")}<span>No account needed. Your garden lives on this device and is never uploaded. You can back it up anytime in Profile. <a href="privacy.html">Privacy Policy</a> · <a href="terms.html">Terms</a></span></p>
          <button class="btn btn-lg" type="submit">Plant my seed</button>
          <p class="restore-line">New phone or browser? <button class="link-btn" type="button" id="obRestore">Restore a backup</button></p>
        </form>
      </section>`;
    $("#obForm").addEventListener("change", (e) => {
      if (e.target.name !== "species") return;
      const id = e.target.value;
      $("#obPreview").innerHTML = Art.renderPlant(4, { species: id });
      $("#obCaption").textContent = `Your ${Art.SPECIES[id].name.toLowerCase()}, fully bloomed`;
    });
    $("#obForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      if (!String(fd.get("plant") || "").trim()) return fieldError($("#obPlant"), "Give your plant a name, like Sprouty.");
      state.profile = { name: String(fd.get("name") || "").trim(), createdAt: new Date().toISOString() };
      newPlant(String(fd.get("plant") || "").trim() || "Sprouty", String(fd.get("species") || "classic"));
      state.lastVisit = dayKey(new Date());
      save();
      requestPersistence();
      location.hash = "#/home";
      route(true);
      toast("Your seed is planted!");
    });
    $("#obRestore").addEventListener("click", restoreBackup);
  }

  /* ---------------- Home / Dashboard ---------------- */
  /* Growth tracker: 5 stage nodes on one rail. The fill moves smoothly between
     nodes as days with wins add up, so progress is visible right after a stage-up. */
  function growthHTML(p) {
    const st = p.stage;
    const S = Art.STAGES[st];
    const last = THRESHOLDS[THRESHOLDS.length - 1];
    const days = Math.max(winDays(p), THRESHOLDS[st]); // never show less than the stage reached
    const today = dayKey(new Date());
    const countedToday = plantEntries(p).some((e) => entryDay(e) === today);

    // Position along the rail: each of the 4 gaps is an equal share, filled by days within it.
    let pos = 4;
    if (st < 4) {
      const prev = THRESHOLDS[st], next = THRESHOLDS[st + 1];
      pos = st + Math.max(0, Math.min(1, (days - prev) / (next - prev)));
    }
    const pct = (pos / 4) * 100;

    const nodes = Art.STAGES.map((s, i) => {
      const cls = i < st ? "reached" : i === st ? "reached current" : "future";
      const dot = i <= st ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : `<span>${THRESHOLDS[i]}</span>`;
      return `<li class="node ${cls}"><span class="node-dot">${dot}</span><span class="node-label">${s.label}</span></li>`;
    }).join("");

    let status, hint;
    if (st >= 4) {
      status = `<strong>${days}</strong> days with wins · fully bloomed!`;
      hint = `<button class="link-btn" type="button" data-action="to-garden">Move ${esc(p.name)} to your garden</button> and plant a new seed, whenever you like.`;
    } else {
      const need = THRESHOLDS[st + 1] - days;
      const nextLabel = Art.STAGES[st + 1].label;
      status = st === 0 && days === 0
        ? "Add your first win to watch it sprout."
        : `<strong>${days}</strong> day${days === 1 ? "" : "s"} with wins · <strong>${need}</strong> more until ${nextLabel}`;
      hint = countedToday
        ? `${Art.leafMark()} Today counts! Your plant grows by days with wins, not how many you add.`
        : "Your plant grows by days with wins, not how many you add. There's no rush to bloom.";
    }

    const valueText = `Stage ${st + 1} of 5, ${S.label}. ${days} of ${last} days with wins.`;
    return `
      <div class="growth-row">
        <span class="growth-label">${Art.leafMark()} Growth Progress</span>
        <span class="growth-stage">Stage ${st + 1} of 5 · ${S.label}</span>
      </div>
      <div class="track" role="progressbar" aria-label="Growth progress" aria-valuemin="0" aria-valuemax="${last}" aria-valuenow="${Math.min(days, last)}" aria-valuetext="${valueText}">
        <div class="track-rail"><span class="track-fill" style="width:${pct.toFixed(1)}%"></span></div>
        <ol class="nodes" aria-hidden="true">${nodes}</ol>
      </div>
      <p class="growth-status">${status}</p>
      <p class="growth-hint">${hint}</p>`;
  }

  /* Re-render the growth card, animating the fill from where it was. */
  function updateGrowth(p) {
    const card = $("#growthCard");
    const oldFill = $(".track-fill", card);
    const from = oldFill ? oldFill.style.width : null;
    card.innerHTML = growthHTML(p);
    const fill = $(".track-fill", card);
    if (from && fill && from !== fill.style.width) {
      const to = fill.style.width;
      fill.style.width = from;
      void fill.offsetWidth;
      fill.style.width = to;
    }
  }

  function winItem(e, opts = {}) {
    return `<li class="win">${catIcon(e.category)}<span class="win-text">${esc(e.text)}</span>${opts.time ? `<span class="win-time">${fmtTime(new Date(e.createdAt))}</span>` : ""}${catPill(e.category)}</li>`;
  }

  function weekHTML() {
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
    const counts = {};
    state.entries.forEach((e) => { const k = entryDay(e); counts[k] = (counts[k] || 0) + 1; });
    const todayK = dayKey(now);
    let out = "";
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const k = dayKey(d);
      const n = counts[k] || 0;
      const label = d.toLocaleDateString(undefined, { weekday: "short" });
      const full = d.toLocaleDateString(undefined, { weekday: "long" }) + (n ? `: ${n} win${n > 1 ? "s" : ""}` : ": no wins logged");
      out += `<li class="${k === todayK ? "is-today" : ""}"><a href="#/journal?d=${k}" aria-label="${esc(full)}"><span class="wd">${esc(label)}</span><span class="dot">${n ? Art.leafMark() : ""}</span></a></li>`;
    }
    return out;
  }

  function recentHTML() {
    const last = state.entries.slice().sort(byNewest)[0];
    if (!last) return `<p class="recent-empty">Your first entry will show up here.</p>`;
    return `<p class="recent-label">Recent entry</p>
      <a class="recent-card" href="#/journal?d=${entryDay(last)}">${icon("book")}<span>${esc(last.text)}</span>${icon("chevronRight")}</a>`;
  }

  function cheerHTML() {
    const today = dayKey(new Date());
    const n = state.entries.filter((e) => entryDay(e) === today).length;
    if (!n) return { title: "Every little win counts.", text: "Your garden is always here when you're ready." };
    if (n === 1) return { title: "Look at you grow!", text: "You've already celebrated a win today." };
    return { title: "Look at you grow!", text: `You've celebrated ${n} wins today. That's a lot of good stuff.` };
  }

  function moodHTML() {
    const today = dayKey(new Date());
    const current = state.moods[today];
    return MOODS.map(
      (m) => `<label class="mood-opt">
        <input type="radio" name="mood" value="${m.key}"${current === m.key ? " checked" : ""} />
        ${Art.moodFace(m.fill, m.mouth)}<span>${m.label}</span>
      </label>`
    ).join("");
  }

  function renderHome(view) {
    const p = currentPlant();
    const S = Art.STAGES[p.stage];
    const name = state.profile.name;
    const today = dayKey(new Date());
    const todays = state.entries.filter((e) => entryDay(e) === today).sort(byNewest);
    const cheer = cheerHTML();

    view.innerHTML = `
      <section class="greeting">
        <h1>${name ? `Hey ${esc(name)}!` : "Hey there!"} Ready to grow?</h1>
        <p>${welcomeBack ? "Welcome back. Your garden is always here when you're ready." : "Every little achievement makes a difference."}</p>
      </section>
      ${backupDue() ? `
      <section class="backup-nudge card" aria-labelledby="bk-title">
        <span class="backup-icon">${icon("shield")}</span>
        <div class="backup-copy">
          <h2 id="bk-title">Keep your garden safe</h2>
          <p>Your wins live on this device. Save a backup so you can bring your garden to a new phone or browser.</p>
        </div>
        <div class="backup-actions">
          <button class="btn btn-sm" type="button" data-action="backup-save">${icon("download")} Save a backup</button>
          <button class="btn btn-ghost btn-sm" type="button" data-action="backup-later">Not now</button>
        </div>
      </section>` : ""}

      <div class="dash">
        <section class="plant-panel" aria-labelledby="plant-heading">
          <h2 id="plant-heading" class="visually-hidden">My plant</h2>
          <div class="plant-stage" id="plantStage">${plantArt(p)}</div>
          <div class="plant-name card">
            <span>My Plant: <strong id="plantName">${esc(p.name)}</strong></span>
            <button class="icon-btn" type="button" data-action="rename" aria-label="Rename your plant">${icon("pencil")}</button>
          </div>
          <div class="growth card" id="growthCard">${growthHTML(p)}</div>
        </section>

        <section class="entry card" aria-labelledby="win-heading">
          <form id="winForm" novalidate>
            <h2 id="win-heading">What's your win today? ${Art.leafMark()}</h2>
            <label for="winText" class="visually-hidden">Today, I'm proud that I…</label>
            <textarea id="winText" class="textarea" name="text" maxlength="280" rows="3" placeholder="Today, I'm proud that I…" aria-describedby="winHint winError"></textarea>
            <div class="entry-meta"><span id="winHint" class="field-hint">Big or small, it all counts.</span><span class="counter" id="winCount" aria-hidden="true">0 / 280</span></div>
            <p id="winError" class="field-error" hidden>Write a few words about your win first.</p>
            <div class="entry-actions">
              <label class="visually-hidden" for="winCat">Category (optional)</label>
              <select id="winCat" class="select" name="category">${categoryOptions("")}</select>
              <button class="btn celebrate-btn" type="submit">${icon("plus")} Celebrate My Win</button>
            </div>
          </form>
          <div class="today">
            <h3>Today's wins</h3>
            <ul id="todayList" class="win-list">${todays.length ? todays.map((e) => winItem(e)).join("") : `<li class="win-empty">Nothing yet today, and that's okay. Rest counts, too.</li>`}</ul>
          </div>
        </section>

        <aside class="side">
          <section class="card card-lavender journal-peek" aria-labelledby="jp-heading">
            <a class="peek-head" href="#/journal"><h2 id="jp-heading">${icon("journal")} Growth Journal</h2>${icon("chevronRight")}</a>
            <ol class="week" id="week" aria-label="This week">${weekHTML()}</ol>
            <div id="recent">${recentHTML()}</div>
          </section>
          <section class="card card-sage mood">
            <fieldset>
              <legend><h2>How are you feeling today?</h2></legend>
              <p class="field-hint">Optional. It never affects your plant.</p>
              <div class="mood-options">${moodHTML()}</div>
            </fieldset>
          </section>
        </aside>

        <section class="cheer card card-lavender" aria-labelledby="cheerTitle">
          <div class="cheer-sprout" aria-hidden="true">${Art.leafMark()}</div>
          <div class="cheer-copy"><h2 id="cheerTitle">${cheer.title}</h2><p id="cheerText">${cheer.text}</p></div>
          <div class="cheer-can">${Art.renderWateringCan()}</div>
        </section>
      </div>`;

    const form = $("#winForm");
    const ta = $("#winText");
    const count = $("#winCount");
    const err = $("#winError");

    ta.addEventListener("input", () => {
      count.textContent = ta.value.length + " / 280";
      if (ta.value.trim()) { err.hidden = true; ta.removeAttribute("aria-invalid"); }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = ta.value.trim();
      if (!text) {
        err.hidden = false;
        ta.setAttribute("aria-invalid", "true");
        ta.focus();
        return;
      }
      const before = p.stage;
      const unlockedBefore = unlockedList();
      state.entries.push({ id: uid(), text, category: $("#winCat").value || null, createdAt: new Date().toISOString(), plantId: p.id });
      syncStage(p);
      save();

      form.reset();
      count.textContent = "0 / 280";
      const todaysNow = state.entries.filter((x) => entryDay(x) === dayKey(new Date())).sort(byNewest);
      $("#todayList").innerHTML = todaysNow.map((x) => winItem(x)).join("");
      $("#todayList .win").classList.add("is-new");
      $("#week").innerHTML = weekHTML();
      $("#recent").innerHTML = recentHTML();
      const c = cheerHTML();
      $("#cheerTitle").textContent = c.title;
      $("#cheerText").textContent = c.text;
      updateGrowth(p);

      const stageEl = $("#plantStage");
      const grew = p.stage > before;
      const fresh = unlockedList().filter((id) => !unlockedBefore.includes(id));
      if (grew) {
        stageEl.innerHTML = plantArt(p);
        stageEl.classList.remove("grow");
        void stageEl.offsetWidth;
        stageEl.classList.add("grow");
      }
      if (fresh.length) {
        toast(`New plant unlocked: ${fresh.map((id) => Art.SPECIES[id].name).join(" & ")}!`);
      } else {
        toast(grew ? STAGE_UP[p.stage] : CHEERS[Math.floor(Math.random() * CHEERS.length)]);
      }
      celebrate(stageEl, grew);
    });

    $$(".mood-opt input", view).forEach((r) =>
      r.addEventListener("change", () => {
        state.moods[dayKey(new Date())] = r.value;
        save();
        toast("Thanks for checking in.");
      })
    );
  }

  function homeClicks(e) {
    const btn = e.target.closest("[data-action]");
    if (!btn || $("#view").dataset.view !== "home") return;
    const p = currentPlant();
    if (btn.dataset.action === "rename") renamePlant(p, () => route());
    if (btn.dataset.action === "to-garden") moveToGarden(p);
    if (btn.dataset.action === "backup-save" || btn.dataset.action === "backup-later") {
      if (btn.dataset.action === "backup-save") {
        exportBackup();
        toast("Backup saved. Keep that file somewhere safe.");
      } else {
        snoozeBackup();
      }
      const card = btn.closest(".backup-nudge");
      if (card) card.remove();
    }
  }

  function renamePlant(p, after) {
    openModal(
      `<form method="dialog" class="modal-body">
        <h2>Rename your plant</h2>
        <div class="field">
          <label class="field-label" for="mName">Plant name</label>
          <input class="input" id="mName" name="name" value="${esc(p.name)}" maxlength="24" required />
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" value="cancel" formnovalidate>Cancel</button>
          <button class="btn" value="ok">Save name</button>
        </div>
      </form>`,
      (fd) => {
        const n = String(fd.get("name") || "").trim();
        if (!n) return fieldError($("#mName"), "Give your plant a name.");
        p.name = n;
        save();
        after && after();
        toast("Name saved.");
      }
    );
  }

  function moveToGarden(p) {
    openModal(
      `<form method="dialog" class="modal-body">
        <h2>Move ${esc(p.name)} to your garden?</h2>
        <p>${esc(p.name)} will live in My Garden for good, and a new seed will be planted here. Your journal stays exactly as it is.</p>
        <div class="field">
          <label class="field-label" for="mNew">Name your new plant</label>
          <input class="input" id="mNew" name="name" value="Bud" maxlength="24" required />
        </div>
        <fieldset class="species-field">
          <legend class="field-label">Choose what to grow next</legend>
          ${speciesPickerHTML("species", speciesOf(p))}
        </fieldset>
        <div class="modal-actions">
          <button class="btn btn-ghost" value="cancel" formnovalidate>Not yet</button>
          <button class="btn" value="ok">Move & plant a seed</button>
        </div>
      </form>`,
      (fd) => {
        const n = String(fd.get("name") || "").trim();
        const sp = String(fd.get("species") || "");
        if (!n) return fieldError($("#mNew"), "Give your new plant a name.");
        if (!Art.SPECIES[sp] || !isUnlocked(sp)) return false;
        p.bloomedAt = new Date().toISOString();
        newPlant(n, sp);
        save();
        route();
        toast(`${p.name} is in your garden. A new seed is planted!`);
      },
      { wide: true }
    );
  }

  VIEWS.home = renderHome;

  /* ---------------- Init ---------------- */
  function init() {
    applyMotion();
    systemReduce.addEventListener && systemReduce.addEventListener("change", applyMotion);
    $$("[data-art='logo']").forEach((el) => (el.innerHTML = Art.renderLogoMark()));
    $$("[data-art='avatar']").forEach((el) => (el.innerHTML = Art.renderLogoMark()));
    $$("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon)));

    const today = dayKey(new Date());
    if (state.lastVisit && state.lastVisit !== today) {
      const gap = (parseDay(today) - parseDay(state.lastVisit)) / 86400000;
      welcomeBack = gap >= 2;
    }
    if (state.profile) {
      const p = currentPlant();
      if (p) syncStage(p);
      state.lastVisit = today;
      save();
    }

    $("#view").addEventListener("click", homeClicks);
    window.addEventListener("hashchange", () => route(true));
    route(false);
    watchDay(today);
  }

  /* The page can stay open past midnight, or a phone can resume the app days later
     without reloading it. Check the date when the app comes back into view and every
     30 seconds, and redraw the page once the day has changed so "today" is really today. */
  function watchDay(start) {
    let shown = start;
    let pending = false;
    const busy = () => {
      if (document.querySelector("dialog[open]")) return true;
      const a = document.activeElement;
      return !!(a && /^(TEXTAREA|INPUT)$/.test(a.tagName) && a.value && a.type !== "radio");
    };
    const check = () => {
      if (document.hidden) return;
      const now = dayKey(new Date());
      if (now === shown && !pending) return;
      if (now !== shown) {
        const gap = (parseDay(now) - parseDay(shown)) / 86400000;
        welcomeBack = gap >= 2;
        shown = now;
        pending = true;
      }
      if (busy()) return; // don't wipe a win someone is typing; try again on the next check
      pending = false;
      if (state.profile) {
        const p = currentPlant();
        if (p) syncStage(p);
        state.lastVisit = now;
        save();
        route(false);
      }
    };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    setInterval(check, 30000);
  }

  /* Public API for views.js */
  window.Rooted = {
    state, save, resetAll, esc, icon, uid, dayKey, entryDay, parseDay, fmtLong, fmtShort, fmtTime, byNewest,
    CATEGORIES, MOODS, THRESHOLDS, catByKey, moodByKey, catIcon, catPill, categoryOptions,
    currentPlant, plantEntries, winDays, syncStage, stageForDays, renamePlant, moveToGarden,
    exportBackup, restoreBackup, requestPersistence, fieldError,
    plantArt, speciesOf, speciesName, lifetimeDays, isUnlocked, speciesPickerHTML, changeSpecies,
    toast, openModal, confirmModal, applyMotion, route,
    register: (name, fn) => { VIEWS[name] = fn; },
  };

  document.addEventListener("DOMContentLoaded", init);
})();
