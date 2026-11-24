/* Rooted app — Journal, Garden and Profile views.
 * Each render builds fresh DOM inside #view and attaches listeners to that new DOM,
 * so re-rendering never stacks up duplicate handlers. */
(function () {
  "use strict";
  const R = window.Rooted;
  const Art = window.RootedArt;
  const { esc, icon, state } = R;
  const $ = (sel, root = document) => root.querySelector(sel);

  /* =====================================================================
     Growth Journal
     ===================================================================== */
  let jMonth = null; // Date: first day of shown month
  let jSelected = null; // "YYYY-MM-DD"
  let jFilter = "";

  function entriesByDay() {
    const map = {};
    state.entries.forEach((e) => { (map[R.entryDay(e)] = map[R.entryDay(e)] || []).push(e); });
    return map;
  }

  function calendarHTML() {
    const map = entriesByDay();
    const y = jMonth.getFullYear(), m = jMonth.getMonth();
    const first = new Date(y, m, 1);
    const daysIn = new Date(y, m + 1, 0).getDate();
    const lead = (first.getDay() + 6) % 7; // Monday-first
    const todayK = R.dayKey(new Date());
    let cells = "";
    for (let i = 0; i < lead; i++) cells += `<span class="cal-blank" aria-hidden="true"></span>`;
    let monthWins = 0, monthDays = 0;
    for (let d = 1; d <= daysIn; d++) {
      const date = new Date(y, m, d);
      const k = R.dayKey(date);
      const n = (map[k] || []).length;
      if (n) { monthWins += n; monthDays++; }
      const label = date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) + (n ? `, ${n} win${n > 1 ? "s" : ""}` : "");
      cells += `<button type="button" class="cal-day${n ? " has-wins" : ""}${k === todayK ? " is-today" : ""}" data-day="${k}" aria-pressed="${k === jSelected}" aria-label="${esc(label)}">
        <span class="cal-num">${d}</span>${n ? Art.leafMark() : ""}</button>`;
    }
    const wd = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((w) => `<span>${w}</span>`).join("");
    const summary = monthWins
      ? `${monthWins} win${monthWins > 1 ? "s" : ""} across ${monthDays} day${monthDays > 1 ? "s" : ""} this month.`
      : "No wins this month yet. Your garden will wait.";
    return `
      <div class="cal-head">
        <button class="icon-btn" type="button" data-nav="-1" aria-label="Previous month">${icon("chevronLeft")}</button>
        <h2 id="calTitle" aria-live="polite">${jMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</h2>
        <button class="icon-btn" type="button" data-nav="1" aria-label="Next month">${icon("chevronRight")}</button>
      </div>
      <div class="cal-weekdays" aria-hidden="true">${wd}</div>
      <div class="cal-grid">${cells}</div>
      <p class="cal-summary">${R.icon("leaf")}<span>${summary}</span></p>`;
  }

  function journalItem(e) {
    const t = R.fmtTime(new Date(e.createdAt));
    return `<li class="win jwin" data-id="${e.id}">
      ${R.catIcon(e.category)}
      <div class="win-body">
        <span class="win-text">${esc(e.text)}</span>
        <span class="win-sub"><span class="win-time">${t}</span>${R.catPill(e.category)}</span>
      </div>
      <div class="win-actions">
        <button class="icon-btn" type="button" data-act="edit" aria-label="Edit win: ${esc(e.text)}">${icon("pencil")}</button>
        <button class="icon-btn icon-btn-danger" type="button" data-act="delete" aria-label="Delete win: ${esc(e.text)}">${icon("trash")}</button>
      </div>
    </li>`;
  }

  function dayHTML() {
    const date = R.parseDay(jSelected);
    const list = (entriesByDay()[jSelected] || []).slice().sort(R.byNewest).filter((e) => !jFilter || e.category === jFilter);
    const mood = R.moodByKey(state.moods[jSelected]);
    const isToday = jSelected === R.dayKey(new Date());
    const filterOpts = `<option value="">All categories</option>` + R.CATEGORIES.map((c) => `<option value="${c.key}"${c.key === jFilter ? " selected" : ""}>${esc(c.label)}</option>`).join("");
    let body;
    if (list.length) body = `<ul class="win-list journal-list">${list.map(journalItem).join("")}</ul>`;
    else if (jFilter) body = `<p class="day-empty">No wins in this category on this day.</p>`;
    else body = `<div class="day-empty">
        <p>No wins logged this day. That's okay. Rest counts, too.</p>
        ${isToday ? `<a class="btn btn-sm" href="#/home">${icon("plus")} Add a win</a>` : ""}
      </div>`;
    return `
      <div class="day-head">
        <h2 id="dayTitle">${isToday ? "Today · " : ""}${esc(R.fmtLong(date))}</h2>
        <label class="visually-hidden" for="jFilter">Filter by category</label>
        <select class="select select-sm" id="jFilter">${filterOpts}</select>
      </div>
      ${mood ? `<p class="day-mood">${Art.moodFace(mood.fill, mood.mouth)}<span>You checked in feeling <strong>${mood.label.toLowerCase()}</strong>.</span></p>` : ""}
      ${body}`;
  }

  function renderJournal(view, params) {
    const d = params.get("d");
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
      jSelected = d;
      const dt = R.parseDay(d);
      jMonth = new Date(dt.getFullYear(), dt.getMonth(), 1);
    }
    const now = new Date();
    if (!jSelected) jSelected = R.dayKey(now);
    if (!jMonth) jMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    view.innerHTML = `
      <header class="page-head">
        <h1>Growth Journal</h1>
        <p>Every leaf marks a day you noticed something good.</p>
      </header>
      <div class="journal">
        <section class="card cal" aria-labelledby="calTitle"></section>
        <section class="card day" aria-labelledby="dayTitle"></section>
      </div>`;

    const wrap = $(".journal", view);
    const cal = $(".cal", view);
    const day = $(".day", view);
    const paint = () => { cal.innerHTML = calendarHTML(); day.innerHTML = dayHTML(); };
    paint();

    wrap.addEventListener("click", (e) => {
      const nav = e.target.closest("[data-nav]");
      if (nav) {
        jMonth = new Date(jMonth.getFullYear(), jMonth.getMonth() + Number(nav.dataset.nav), 1);
        cal.innerHTML = calendarHTML();
        $(`[data-nav="${nav.dataset.nav}"]`, cal).focus();
        return;
      }
      const dayBtn = e.target.closest("[data-day]");
      if (dayBtn) {
        jSelected = dayBtn.dataset.day;
        history.replaceState(null, "", "#/journal?d=" + jSelected);
        cal.querySelectorAll("[data-day]").forEach((b) => b.setAttribute("aria-pressed", String(b === dayBtn)));
        day.innerHTML = dayHTML();
        return;
      }
      const act = e.target.closest("[data-act]");
      if (!act) return;
      const li = act.closest("[data-id]");
      const entry = state.entries.find((x) => x.id === li.dataset.id);
      if (!entry) return;

      if (act.dataset.act === "delete") {
        // Work out up front whether this deletion moves the plant back a stage.
        const plant = state.plants.find((p) => p.id === entry.plantId);
        const growing = plant && !plant.bloomedAt;
        const daysAfter = new Set(state.entries.filter((x) => x.plantId === entry.plantId && x.id !== entry.id).map(R.entryDay)).size;
        const stageAfter = growing ? R.stageForDays(daysAfter) : plant ? plant.stage : 0;
        const shrinks = growing && stageAfter < plant.stage;
        const growthNote = !growing
          ? ""
          : shrinks
          ? ` It was your only win that day, so <strong>${esc(plant.name)}</strong> will go back to the ${Art.STAGES[stageAfter].label} stage.`
          : ` ${esc(plant.name)} will stay at the ${Art.STAGES[plant.stage].label} stage.`;
        R.confirmModal(
          { title: "Delete this win?", body: `“${esc(entry.text)}” will be removed from your journal. This can't be undone.${growthNote}`, confirm: "Delete win", danger: true },
          () => {
            state.entries = state.entries.filter((x) => x.id !== entry.id);
            if (growing) R.syncStage(plant);
            R.save();
            paint();
            $("#dayTitle", day).setAttribute("tabindex", "-1");
            $("#dayTitle", day).focus();
            R.toast(shrinks ? `Win deleted. ${plant.name} is back to ${Art.STAGES[stageAfter].label}.` : "Win deleted.");
          }
        );
      }

      if (act.dataset.act === "edit") {
        li.classList.add("editing");
        li.innerHTML = `
          <form class="edit-form" novalidate>
            <label class="visually-hidden" for="ed-${entry.id}">Edit your win</label>
            <textarea class="textarea" id="ed-${entry.id}" maxlength="280" rows="2" required>${esc(entry.text)}</textarea>
            <div class="edit-row">
              <label class="visually-hidden" for="ec-${entry.id}">Category</label>
              <select class="select select-sm" id="ec-${entry.id}">${R.categoryOptions(entry.category)}</select>
              <button class="btn btn-ghost btn-sm" type="button" data-cancel>Cancel</button>
              <button class="btn btn-sm" type="submit">Save</button>
            </div>
          </form>`;
        const form = $("form", li);
        const ta = $("textarea", form);
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
        $("[data-cancel]", form).addEventListener("click", () => { day.innerHTML = dayHTML(); });
        form.addEventListener("submit", (ev) => {
          ev.preventDefault();
          const text = ta.value.trim();
          if (!text) { R.fieldError(ta, "Write a few words about your win."); return; }
          entry.text = text;
          entry.category = $("select", form).value || null;
          entry.updatedAt = new Date().toISOString();
          R.save();
          day.innerHTML = dayHTML();
          R.toast("Win updated.");
        });
      }
    });

    wrap.addEventListener("change", (e) => {
      if (e.target.id === "jFilter") {
        jFilter = e.target.value;
        day.innerHTML = dayHTML();
        $("#jFilter", day).focus();
      }
    });
  }

  /* =====================================================================
     My Garden
     ===================================================================== */
  let gSelected = null;

  function gardenPlants() {
    const bloomed = state.plants.filter((p) => p.bloomedAt).sort((a, b) => (a.bloomedAt < b.bloomedAt ? -1 : 1));
    const cur = R.currentPlant();
    return cur ? bloomed.concat(cur) : bloomed;
  }

  function plantDetailHTML(p) {
    const S = Art.STAGES[p.stage];
    const entries = R.plantEntries(p).sort(R.byNewest);
    const isCurrent = p.id === state.currentPlantId;
    const status = p.bloomedAt ? `Bloomed ${R.fmtShort(new Date(p.bloomedAt))}` : "Growing now";
    const moments = entries.slice(0, 3);
    return `
      <div class="detail-head">
        <div>
          <p class="eyebrow">${status}</p>
          <h2 id="detailTitle">${esc(p.name)}</h2>
        </div>
        ${isCurrent ? `<button class="btn btn-soft btn-sm" type="button" data-g="rename">${icon("pencil")} Rename</button>` : ""}
      </div>
      <dl class="facts">
        <div><dt>Plant type</dt><dd>${esc(R.speciesName(p))}</dd></div>
        <div><dt>Started</dt><dd>${R.fmtShort(new Date(p.startedAt))}</dd></div>
        <div><dt>Growth</dt><dd>${S.label}</dd></div>
        <div><dt>Days with wins</dt><dd>${R.winDays(p)}</dd></div>
        <div><dt>Wins</dt><dd>${entries.length}</dd></div>
        <div><dt>Stage</dt><dd>${p.stage + 1} of 5</dd></div>
      </dl>
      <h3 class="moments-title">Journal moments</h3>
      ${moments.length
        ? `<ul class="moments">${moments.map((e) => `<li><a href="#/journal?d=${R.entryDay(e)}">${R.catIcon(e.category)}<span class="m-text">${esc(e.text)}</span><span class="m-date">${R.fmtShort(new Date(e.createdAt))}</span></a></li>`).join("")}</ul>`
        : `<p class="day-empty">No moments yet. They'll appear here as you add wins.</p>`}
      ${isCurrent && p.stage >= 4 ? `<button class="btn" type="button" data-g="move">${icon("garden")} Move to garden & plant a new seed</button>` : ""}
      ${isCurrent && p.stage < 4 ? `<a class="btn btn-outline" href="#/home">${icon("plus")} Add a win for ${esc(p.name)}</a>` : ""}`;
  }

  /* Every plant type, with what's unlocked and how far away the rest are. */
  function collectionHTML() {
    const days = R.lifetimeDays();
    const items = Art.SPECIES_ORDER.map((id) => {
      const sp = Art.SPECIES[id];
      const open = days >= sp.unlock;
      const left = sp.unlock - days;
      return `<li class="coll-item${open ? "" : " is-locked"}">
        <span class="species-art">${Art.renderPlant(4, { species: id, crop: false, label: open ? sp.name : `${sp.name} (locked)` })}${open ? "" : `<span class="species-lock">${icon("lock")}</span>`}</span>
        <span class="species-name">${esc(sp.name)}</span>
        <span class="species-meta">${open ? "Unlocked" : `${left} more day${left === 1 ? "" : "s"} with wins`}</span>
      </li>`;
    }).join("");
    return `
      <section class="card collection" aria-labelledby="collTitle">
        <div class="coll-head">
          <h2 id="collTitle">Plant collection</h2>
          <p class="field-hint">You've had <strong>${days}</strong> day${days === 1 ? "" : "s"} with wins in total. New plants unlock along the way, and breaks never take them back.</p>
        </div>
        <ul class="coll-grid">${items}</ul>
      </section>`;
  }

  function renderGarden(view) {
    const plants = gardenPlants();
    if (!gSelected || !plants.find((p) => p.id === gSelected)) gSelected = state.currentPlantId;
    const empties = Math.max(0, 4 - plants.length);
    const bloomedCount = plants.filter((p) => p.bloomedAt).length;

    view.innerHTML = `
      <header class="page-head">
        <h1>My Garden</h1>
        <p>${bloomedCount ? `${bloomedCount} plant${bloomedCount > 1 ? "s have" : " has"} bloomed here. Every one grew from your wins.` : "When your plant blooms, it can live here forever. There's no rush."}</p>
      </header>
      <div class="garden-layout">
        <section class="garden card" aria-label="Your garden">
          <div class="garden-bg">${Art.renderGardenScene()}</div>
          <ul class="plots">
            ${plants.map((p) => `
              <li>
                <button type="button" class="plot" data-plant="${p.id}" aria-pressed="${p.id === gSelected}">
                  ${R.plantArt(p)}
                  <span class="plot-name">${esc(p.name)}${p.id === state.currentPlantId ? ` <span class="plot-tag">Now</span>` : ""}</span>
                </button>
              </li>`).join("")}
            ${Array.from({ length: empties }).map(() => `<li class="plot-empty" aria-hidden="true"><span class="plot-soil"></span><span class="plot-name">A future plant</span></li>`).join("")}
          </ul>
        </section>
        <section class="card plant-detail" aria-labelledby="detailTitle" aria-live="polite"></section>
      </div>
      ${collectionHTML()}`;

    const detail = $(".plant-detail", view);
    const showDetail = () => { detail.innerHTML = plantDetailHTML(state.plants.find((p) => p.id === gSelected)); };
    showDetail();

    $(".garden-layout", view).addEventListener("click", (e) => {
      const plot = e.target.closest("[data-plant]");
      if (plot) {
        gSelected = plot.dataset.plant;
        view.querySelectorAll("[data-plant]").forEach((b) => b.setAttribute("aria-pressed", String(b === plot)));
        showDetail();
        return;
      }
      const g = e.target.closest("[data-g]");
      if (!g) return;
      const p = R.currentPlant();
      if (g.dataset.g === "rename") R.renamePlant(p, () => renderGarden(view));
      if (g.dataset.g === "move") R.moveToGarden(p);
    });
  }

  /* =====================================================================
     Profile & settings
     ===================================================================== */
  function renderProfile(view) {
    const p = R.currentPlant();
    const motion = state.prefs.motion;
    const radio = (val, label, hint) => `
      <label class="choice">
        <input type="radio" name="motion" value="${val}"${motion === val ? " checked" : ""} />
        <span><strong>${label}</strong><small>${hint}</small></span>
      </label>`;

    view.innerHTML = `
      <header class="page-head">
        <h1>Profile</h1>
        <p>Make Rooted feel like yours.</p>
      </header>
      <div class="profile-grid">
        <section class="card" aria-labelledby="pf-you">
          <h2 id="pf-you" class="card-title">${icon("profile")} About you</h2>
          <form id="nameForm" class="stack">
            <div class="field">
              <label class="field-label" for="pfName">Display name</label>
              <input class="input" id="pfName" name="name" value="${esc(state.profile.name || "")}" maxlength="30" autocomplete="given-name" />
              <span class="field-hint">Used in your greeting. Leave it blank for "Hey there!"</span>
            </div>
            <button class="btn btn-sm" type="submit">Save name</button>
          </form>
        </section>

        <section class="card" aria-labelledby="pf-plant">
          <h2 id="pf-plant" class="card-title">${icon("sprout")} Your plant</h2>
          <div class="pf-plant">
            <div class="pf-plant-art">${R.plantArt(p)}</div>
            <div>
              <p class="pf-plant-name">${esc(p.name)}</p>
              <p class="field-hint">${esc(R.speciesName(p))} · Stage ${p.stage + 1} of 5 · ${Art.STAGES[p.stage].label}</p>
              <div class="btn-row">
                <button class="btn btn-soft btn-sm" type="button" id="pfRename">${icon("pencil")} Rename</button>
                <button class="btn btn-outline btn-sm" type="button" id="pfSpecies">${icon("sprout")} Change plant type</button>
              </div>
            </div>
          </div>
        </section>

        <section class="card" aria-labelledby="pf-motion">
          <fieldset class="stack">
            <legend><h2 id="pf-motion" class="card-title">${icon("sparkle")} Motion</h2></legend>
            <p class="field-hint">Choose how much your plant and the interface move.</p>
            ${radio("system", "Match my device", "Follows your system's reduced-motion setting.")}
            ${radio("reduce", "Reduce motion", "No swaying, bouncing or sparkles.")}
            ${radio("full", "Full motion", "Every bounce and sparkle, always.")}
          </fieldset>
        </section>

        <section class="card card-sage safe" aria-labelledby="pf-safe">
          <h2 id="pf-safe" class="card-title">${icon("download")} Keep your garden safe</h2>
          <p>Rooted has no accounts, so your garden lives on this device. A backup file is how you bring it to a new phone or browser.</p>
          <div class="safe-row">
            <div>
              <strong>Backup</strong>
              <p class="field-hint">${state.prefs.lastBackupAt ? "Last saved " + R.fmtShort(new Date(state.prefs.lastBackupAt)) + "." : "You haven't saved a backup yet."} ${state.entries.length} win${state.entries.length === 1 ? "" : "s"} · ${state.plants.length} plant${state.plants.length === 1 ? "" : "s"}</p>
            </div>
            <div class="btn-row">
              <button class="btn btn-sm" type="button" id="pfExport">${icon("download")} Save a backup</button>
              <button class="btn btn-outline btn-sm" type="button" id="pfRestore">Restore from a backup</button>
            </div>
          </div>
          <div class="safe-row">
            <div>
              <strong>Protection on this device</strong>
              <p class="field-hint" id="pfPersist">Checking…</p>
            </div>
            <div class="btn-row"><button class="btn btn-outline btn-sm" type="button" id="pfPersistBtn" hidden>${icon("shield")} Protect my garden</button></div>
          </div>
          <div class="safe-row">
            <div>
              <strong>Home screen</strong>
              <p class="field-hint" id="pfInstallText">Checking…</p>
            </div>
            <div class="btn-row"><button class="btn btn-outline btn-sm" type="button" id="pfInstallBtn" hidden>${icon("plus")} Add to home screen</button></div>
          </div>
        </section>

        <section class="card" aria-labelledby="pf-privacy">
          <h2 id="pf-privacy" class="card-title">${icon("shield")} Privacy</h2>
          <ul class="privacy-list">
            <li>Your wins, moods and plants are saved <strong>only on this device</strong>, in this browser.</li>
            <li>Nothing is uploaded, shared or used for analytics. Backup files stay wherever you save them.</li>
            <li>Clearing this browser's data erases your garden, so keep a backup if you'd like to be safe.</li>
          </ul>
          <p class="field-hint">Read the full <a href="privacy.html">Privacy Policy</a> and <a href="terms.html">Terms of Use</a>.</p>
          <div class="btn-row">
            <button class="btn btn-danger btn-sm" type="button" id="pfDelete">${icon("trash")} Delete everything</button>
          </div>
        </section>

        <section class="card card-lavender support" aria-labelledby="pf-support">
          <h2 id="pf-support" class="card-title">${icon("heart")} A gentle note</h2>
          <p>Rooted is a reflection tool, not therapy, diagnosis or medical care. If things feel heavy, please reach out to someone you trust or a professional.</p>
          <p>In the US, you can call or text <strong>988</strong> (Suicide &amp; Crisis Lifeline) any time. If you're in immediate danger, call your local emergency number.</p>
        </section>
      </div>`;

    $("#nameForm", view).addEventListener("submit", (e) => {
      e.preventDefault();
      state.profile.name = $("#pfName", view).value.trim();
      R.save();
      R.toast("Name saved.");
    });
    $("#pfRename", view).addEventListener("click", () => R.renamePlant(p, () => renderProfile(view)));
    $("#pfSpecies", view).addEventListener("click", () => R.changeSpecies(p, () => renderProfile(view)));
    view.querySelectorAll('input[name="motion"]').forEach((r) =>
      r.addEventListener("change", () => {
        state.prefs.motion = r.value;
        R.save();
        R.applyMotion();
        R.toast("Motion setting saved.");
      })
    );
    $("#pfExport", view).addEventListener("click", () => {
      R.exportBackup();
      R.toast("Backup saved. Keep that file somewhere safe.");
      renderProfile(view);
    });
    $("#pfRestore", view).addEventListener("click", R.restoreBackup);

    // Storage protection: ask the browser not to auto-clear Rooted (e.g. Safari after idle days)
    const persistText = $("#pfPersist", view), persistBtn = $("#pfPersistBtn", view);
    const showPersist = (yes) => {
      persistText.textContent = yes
        ? "Protected: this browser won't clear your garden automatically."
        : "Not protected yet. Some browsers clear site data after a while (Safari after about a week away).";
      persistBtn.hidden = !!yes || !(navigator.storage && navigator.storage.persist);
    };
    if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(showPersist, () => showPersist(false));
    else { persistText.textContent = "This browser doesn't offer storage protection. Keeping a backup is the safest option."; }
    persistBtn.addEventListener("click", () =>
      R.requestPersistence().then((yes) => {
        showPersist(yes);
        R.toast(yes ? "Your garden is protected on this device." : "This browser didn't allow it. Adding Rooted to your home screen usually helps.");
      })
    );

    // Home screen install
    const P = window.RootedPWA;
    const installText = $("#pfInstallText", view), installBtn = $("#pfInstallBtn", view);
    const showInstall = () => {
      if (P.isStandalone()) { installText.textContent = "Rooted is on your home screen. Nice!"; installBtn.hidden = true; }
      else if (P.canPrompt()) { installText.textContent = "Open Rooted like an app, and help keep your garden from being cleared."; installBtn.hidden = false; }
      else if (P.isIOS()) { installText.innerHTML = "On iPhone or iPad: tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>. This also stops Safari from clearing your garden."; installBtn.hidden = true; }
      else { installText.textContent = "Use your browser's menu and choose \"Install app\" or \"Add to Home Screen\"."; installBtn.hidden = true; }
    };
    showInstall();
    P.onChange(showInstall);
    installBtn.addEventListener("click", () => P.prompt().then(showInstall));
    $("#pfDelete", view).addEventListener("click", () =>
      R.confirmModal(
        {
          title: "Delete everything?",
          body: "This permanently erases every win, mood, plant and setting from this browser. It can't be undone. You may want to save a backup first.",
          confirm: "Delete everything",
          danger: true,
        },
        () => {
          R.resetAll();
          R.applyMotion();
          location.hash = "";
          R.route(true);
        }
      )
    );
  }

  R.register("journal", renderJournal);
  R.register("garden", renderGarden);
  R.register("profile", renderProfile);
})();
