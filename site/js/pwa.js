/* Home-screen install + offline support.
 * - Registers the service worker (sw.js) on https or localhost.
 * - Catches the browser's install prompt so Profile can offer an "Add to home screen" button.
 * Exposes window.RootedPWA for the Profile page. */
(function () {
  "use strict";
  var deferred = null;
  var listeners = [];
  var notify = function () { listeners.forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } }); };

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); // show our own calm button instead of the browser's banner
    deferred = e;
    notify();
  });
  window.addEventListener("appinstalled", function () {
    deferred = null;
    notify();
  });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline support is optional */ });
    });
  }

  window.RootedPWA = {
    isStandalone: function () {
      return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    },
    isIOS: function () {
      var ua = navigator.userAgent;
      return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    },
    canPrompt: function () { return !!deferred; },
    prompt: function () {
      if (!deferred) return Promise.resolve(false);
      var e = deferred;
      deferred = null;
      e.prompt();
      return e.userChoice.then(function (c) { notify(); return c && c.outcome === "accepted"; }, function () { return false; });
    },
    onChange: function (fn) { listeners.push(fn); },
  };
})();
