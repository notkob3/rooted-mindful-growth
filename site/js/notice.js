/* Privacy notice (shown once per browser).
 * Rooted sets no cookies and runs no tracking, so there's nothing to consent to:
 * this banner informs instead of asking. If analytics or other non-essential storage
 * is ever added, this must become a real opt-in consent banner. */
(function () {
  "use strict";
  var KEY = "rooted:notice-v1";
  try { if (localStorage.getItem(KEY)) return; } catch (e) { return; }

  function show() {
    var el = document.createElement("section");
    el.className = "privacy-notice";
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Privacy notice");
    el.innerHTML =
      '<p><strong>No cookies, no tracking.</strong> Rooted saves your garden only on this device. ' +
      '<a href="privacy.html">Read our privacy policy</a>.</p>' +
      '<button type="button" class="btn btn-sm">Got it</button>';
    el.querySelector("button").addEventListener("click", function () {
      try { localStorage.setItem(KEY, new Date().toISOString()); } catch (e) { /* storage off */ }
      el.classList.add("leaving");
      setTimeout(function () { el.remove(); }, 220);
    });
    document.body.appendChild(el);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", show);
  else show();
})();
