/* Rooted app — core (storage, growth rules, router, helpers) + Home dashboard.
 * Journal, Garden and Profile views live in views.js and register themselves.
 *
 * Storage: everything is kept in this browser's localStorage (prototype only).
 * Growth rule: a plant grows by the number of *different days* with at least one
 * win — not by how many wins you log — so there's no reason to pile on entries.
 * Missed days, edits and deletions never shrink a plant.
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
  function resetAll() {
    localStorage.removeItem(KEY);
    Object.assign(state, fresh());
  }

  /* ---------------- Plants & growth ---------------- */
  const currentPlant = () => state.plants.find((p) => p.id === state.currentPlantId) || null;
  const plantEntries = (p) => state.entries.filter((e) => e.plantId === p.id);
  const winDays = (p) => new Set(plantEntries(p).map(entryDay)).size;
  function computeStage(p) {
    const days = winDays(p);
    let s = 0;
    THRESHOLDS.forEach((t, i) => { if (days >= t) s = i; });
    return Math.max(s, p.stage || 0); // never shrinks
  }
  function syncStage(p) {
    p.stage = computeStage(p);
    return p.stage;
  }
  function newPlant(name) {
    const p = { id: uid(), name: name || "Sprouty", startedAt: new Date().toISOString(), bloomedAt: null, stage: 0 };
    state.plants.push(p);
    state.currentPlantId = p.id;
    return p;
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
  function openModal(html, onSubmit) {
    const modal = $("#modal");
    const opener = document.activeElement;
    modal.innerHTML = html;
    const form = $("form", modal);
    form.addEventListener("submit", (e) => {
      const action = e.submitter && e.submitter.value;
      if (action === "cancel") return;
      e.preventDefault();
      if (onSubmit(new FormData(form), action) !== false) modal.close();
    });
    modal.addEventListener("close", () => { if (opener && opener.focus) opener.focus(); }, { once: true });
    modal.showModal();
    const first = $("input, textarea, select", modal);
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
        <div class="onboard-art">${Art.renderPlant(0, { label: "A seed resting in a terracotta pot" })}</div>
        <form id="obForm" class="onboard-form">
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
          <p class="privacy-line">${icon("lock")}<span>Your entries stay in this browser on this device. Nothing is uploaded.</span></p>
          <button class="btn btn-lg" type="submit">Plant my seed</button>
        </form>
      </section>`;
    $("#obForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.profile = { name: String(fd.get("name") || "").trim(), createdAt: new Date().toISOString() };
      newPlant(String(fd.get("plant") || "").trim() || "Sprouty");
      state.lastVisit = dayKey(new Date());
      save();
      location.hash = "#/home";
      route(true);
      toast("Your seed is planted!");
    });
  }

  /* ---------------- Home / Dashboard ---------------- */
  function growthHTML(p) {
    const st = p.stage;
    const S = Art.STAGES[st];
    const days = winDays(p);
    let pct, hint;
    if (st >= 4) {
      pct = 100;
      hint = `${esc(p.name)} has bloomed! <button class="link-btn" type="button" data-action="to-garden">Move it to your garden</button> and plant a new seed, whenever you like.`;
    } else {
      const prev = THRESHOLDS[st], next = THRESHOLDS[st + 1];
      pct = Math.round(Math.max(0, Math.min(1, (days - prev) / (next - prev))) * 100);
      hint = st === 0 ? "Add your first win to watch it sprout." : "Your next leaf is on its way. There's no rush to bloom.";
    }
    return `
      <div class="growth-row">
        <span class="growth-label">${Art.leafMark()} Growth Progress</span>
        <span class="growth-stage">Stage ${st + 1} of 5 · ${S.label}</span>
      </div>
      <div class="bar" role="progressbar" aria-label="Progress to the next stage" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>
      <p class="growth-hint">${hint}</p>`;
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
        <h1>${name ? `Hey ${esc(name)}!` : "Hey there!"} Ready to grow?<span class="greet-rays" aria-hidden="true"><i></i><i></i><i></i></span></h1>
        <p>${welcomeBack ? "Welcome back. Your garden is always here when you're ready." : "Every little achievement makes a difference."}</p>
      </section>

      <div class="dash">
        <section class="plant-panel" aria-labelledby="plant-heading">
          <h2 id="plant-heading" class="visually-hidden">My plant</h2>
          <div class="plant-stage" id="plantStage">${Art.renderPlant(p.stage, { label: `${p.name}, a ${S.label.toLowerCase()}` })}</div>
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
      state.entries.push({ id: uid(), text, category: $("#winCat").value || null, createdAt: new Date().toISOString(), plantId: p.id });
      syncStage(p);
      save();

      form.reset();
      count.textContent = "0 / 280";
      const todaysNow = state.entries.filter((x) => entryDay(x) === today).sort(byNewest);
      $("#todayList").innerHTML = todaysNow.map((x) => winItem(x)).join("");
      $("#todayList .win").classList.add("is-new");
      $("#week").innerHTML = weekHTML();
      $("#recent").innerHTML = recentHTML();
      const c = cheerHTML();
      $("#cheerTitle").textContent = c.title;
      $("#cheerText").textContent = c.text;
      $("#growthCard").innerHTML = growthHTML(p);

      const stageEl = $("#plantStage");
      const grew = p.stage > before;
      if (grew) {
        const NS = Art.STAGES[p.stage];
        stageEl.innerHTML = Art.renderPlant(p.stage, { label: `${p.name}, a ${NS.label.toLowerCase()}` });
        stageEl.classList.remove("grow");
        void stageEl.offsetWidth;
        stageEl.classList.add("grow");
        toast(STAGE_UP[p.stage]);
      } else {
        toast(CHEERS[Math.floor(Math.random() * CHEERS.length)]);
      }
      celebrate(stageEl, grew);
    });

    $$(".mood-opt input", view).forEach((r) =>
      r.addEventListener("change", () => {
        state.moods[today] = r.value;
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
        if (!n) return false;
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
        <div class="modal-actions">
          <button class="btn btn-ghost" value="cancel" formnovalidate>Not yet</button>
          <button class="btn" value="ok">Move & plant a seed</button>
        </div>
      </form>`,
      (fd) => {
        const n = String(fd.get("name") || "").trim();
        if (!n) return false;
        p.bloomedAt = new Date().toISOString();
        newPlant(n);
        save();
        route();
        toast(`${p.name} is in your garden. A new seed is planted!`);
      }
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
  }

  /* Public API for views.js */
  window.Rooted = {
    state, save, resetAll, esc, icon, uid, dayKey, entryDay, parseDay, fmtLong, fmtShort, fmtTime, byNewest,
    CATEGORIES, MOODS, THRESHOLDS, catByKey, moodByKey, catIcon, catPill, categoryOptions,
    currentPlant, plantEntries, winDays, syncStage, renamePlant, moveToGarden,
    toast, openModal, confirmModal, applyMotion, route,
    register: (name, fn) => { VIEWS[name] = fn; },
  };

  document.addEventListener("DOMContentLoaded", init);
})();
