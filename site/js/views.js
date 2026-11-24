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
        R.confirmModal(
          { title: "Delete this win?", body: `“${esc(entry.text)}” will be removed from your journal. This can't be undone. Your plant won't shrink.`, confirm: "Delete win", danger: true },
          () => {
            state.entries = state.entries.filter((x) => x.id !== entry.id);
            R.save();
            paint();
            $("#dayTitle", day).setAttribute("tabindex", "-1");
            $("#dayTitle", day).focus();
            R.toast("Win deleted.");
          }
        );
      }

      if (act.dataset.act === "edit") {
        li.classList.add("editing");
        li.innerHTML = `
          <form class="edit-form">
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
          if (!text) { ta.focus(); return; }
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
        <div><dt>Started</dt><dd>${R.fmtShort(new Date(p.startedAt))}</dd></div>
        <div><dt>Stage</dt><dd>${p.stage + 1} of 5 · ${S.label}</dd></div>
        <div><dt>Days with wins</dt><dd>${R.winDays(p)}</dd></div>
        <div><dt>Wins</dt><dd>${entries.length}</dd></div>
      </dl>
      <h3 class="moments-title">Journal moments</h3>
      ${moments.length
        ? `<ul class="moments">${moments.map((e) => `<li><a href="#/journal?d=${R.entryDay(e)}">${R.catIcon(e.category)}<span class="m-text">${esc(e.text)}</span><span class="m-date">${R.fmtShort(new Date(e.createdAt))}</span></a></li>`).join("")}</ul>`
        : `<p class="day-empty">No moments yet. They'll appear here as you add wins.</p>`}
      ${isCurrent && p.stage >= 4 ? `<button class="btn" type="button" data-g="move">${icon("garden")} Move to garden & plant a new seed</button>` : ""}
      ${isCurrent && p.stage < 4 ? `<a class="btn btn-outline" href="#/home">${icon("plus")} Add a win for ${esc(p.name)}</a>` : ""}`;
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
                  ${Art.renderPlant(p.stage, { label: `${p.name}, ${Art.STAGES[p.stage].label.toLowerCase()}` })}
                  <span class="plot-name">${esc(p.name)}${p.id === state.currentPlantId ? ` <span class="plot-tag">Now</span>` : ""}</span>
                </button>
              </li>`).join("")}
            ${Array.from({ length: empties }).map(() => `<li class="plot-empty" aria-hidden="true"><span class="plot-soil"></span><span class="plot-name">A future plant</span></li>`).join("")}
          </ul>
        </section>
        <section class="card plant-detail" aria-labelledby="detailTitle" aria-live="polite"></section>
      </div>`;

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
            <div class="pf-plant-art">${Art.renderPlant(p.stage, { label: p.name })}</div>
            <div>
              <p class="pf-plant-name">${esc(p.name)}</p>
              <p class="field-hint">Stage ${p.stage + 1} of 5 · ${Art.STAGES[p.stage].label}</p>
              <button class="btn btn-soft btn-sm" type="button" id="pfRename">${icon("pencil")} Rename</button>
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

        <section class="card card-sage" aria-labelledby="pf-privacy">
          <h2 id="pf-privacy" class="card-title">${icon("shield")} Privacy & your data</h2>
          <ul class="privacy-list">
            <li>Your wins, moods and plants are saved <strong>only in this browser</strong>, on this device.</li>
            <li>Nothing is uploaded, shared or used for analytics.</li>
            <li>Clearing your browser data will also erase Rooted. Export a copy if you'd like to keep it.</li>
          </ul>
          <p class="field-hint">${state.entries.length} win${state.entries.length === 1 ? "" : "s"} · ${state.plants.length} plant${state.plants.length === 1 ? "" : "s"} saved</p>
          <div class="btn-row">
            <button class="btn btn-outline btn-sm" type="button" id="pfExport">${icon("download")} Export my data</button>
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
    view.querySelectorAll('input[name="motion"]').forEach((r) =>
      r.addEventListener("change", () => {
        state.prefs.motion = r.value;
        R.save();
        R.applyMotion();
        R.toast("Motion setting saved.");
      })
    );
    $("#pfExport", view).addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `rooted-export-${R.dayKey(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      R.toast("Your data was exported.");
    });
    $("#pfDelete", view).addEventListener("click", () =>
      R.confirmModal(
        {
          title: "Delete everything?",
          body: "This permanently erases every win, mood, plant and setting from this browser. It can't be undone. You may want to export your data first.",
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
