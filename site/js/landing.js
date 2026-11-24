/* Landing page: inject artwork + mobile menu */
(function () {
  "use strict";
  var Art = window.RootedArt;

  function fill(sel, html) {
    document.querySelectorAll(sel).forEach(function (el) { el.innerHTML = html; });
  }

  fill('[data-art="logo"]', Art.renderLogoMark());
  fill('[data-art="hero-scene"]', Art.renderHeroScene());
  fill('[data-art="hero-plant"]', Art.renderPlant(1, { label: "A smiling sprout in a terracotta pot" }));
  fill('[data-art="seed-plant"]', Art.renderPlant(0, { species: "flower", crop: false, label: "A seed resting in a terracotta pot, waiting to sprout" }));
  fill('[data-art="about-plant"]', Art.renderPlant(4, { label: "A blooming plant in a terracotta pot" }));
  fill('[data-art="stages"]', [0, 1, 2, 3, 4].map(function (s) { return Art.renderPlant(s, { species: "flower", crop: false }); }).join(""));
  document.querySelectorAll("[data-icon]").forEach(function (el) { el.innerHTML = Art.icon(el.getAttribute("data-icon")); });

  // Mobile menu
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    toggle.innerHTML = Art.icon(open ? "close" : "menu");
    nav.classList.toggle("open", open);
  }
  toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); toggle.focus(); } });
})();
