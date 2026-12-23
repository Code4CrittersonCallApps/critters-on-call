/* STEM on Call service worker. Scope: /gold/stem/
   HTML network-first (updates show right away; cached copy only offline). CSS/JS/images stale-while-revalidate keyed by full URL, so ?v= cache-busting works.
   Bump VERSION when SHELL changes. */
var VERSION = "stemprev-v5"; /* preview copy: own cache names */
var SHELL = VERSION + "-shell", RUNTIME = VERSION + "-runtime";
var SHELL_URLS = ["./", "app.css?v=4", "app.js?v=5", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png",
  "../css/fonts.css?v=1", "../fonts/dmsans-normal-latin.woff2", "../fonts/dmsans-italic-latin.woff2", "../fonts/fraunces-normal-latin.woff2", "../fonts/fraunces-italic-latin.woff2",
  "../assets/brand/stem-on-call-badge.png", "../privacy/",
  /* Free STEM Labs, cached so they work offline */
  "labs/", "labs/01-vacuum-jar-reseal.html", "labs/02-soil-showdown.html", "labs/03-candle-wax-rescue.html",
  "labs/05-solo-cup-tower.html", "labs/06-qtip-build-challenge.html",
  "labs/kit-straw-stem-challenges.html", "labs/kit-craft-stick-stem-puzzles-challenge.html", "labs/kit-toothpick-playdough-stem-challenges.html",
  "labs/labs.css?v=2", "labs/labs.js?v=1",
  "labs/flyers/stem-lab-01-vacuum-jar-reseal.pdf", "labs/flyers/stem-lab-01-vacuum-jar-reseal.png",
  "labs/flyers/stem-lab-02-soil-showdown.pdf", "labs/flyers/stem-lab-02-soil-showdown.png",
  "labs/flyers/stem-lab-03-candle-wax-rescue.pdf", "labs/flyers/stem-lab-03-candle-wax-rescue.png",
  "labs/flyers/stem-lab-04-candle-to-planter.pdf", "labs/flyers/stem-lab-04-candle-to-planter.png",
  "labs/flyers/stem-lab-05-solo-cup-tower.pdf", "labs/flyers/stem-lab-05-solo-cup-tower.png",
  "labs/flyers/stem-lab-06-qtip-build-challenge.pdf", "labs/flyers/stem-lab-06-qtip-build-challenge.png",
  "labs/img/kit-straw.jpg", "labs/img/kit-craft-stick.jpg", "labs/img/kit-toothpick-playdough.jpg"];
var SCOPE = self.registration.scope;
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) { return c.addAll(SHELL_URLS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("stemprev-") === 0 && k.indexOf(VERSION + "-") !== 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u = req.url;
  var inApp = u.indexOf(SCOPE) === 0 || u.indexOf(new URL("../", SCOPE).href) === 0;
  if (!inApp) return;
  if (req.mode === "navigate" || (req.headers.get("accept") || "").indexOf("text/html") !== -1) {
    e.respondWith(fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(RUNTIME).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || caches.match(SCOPE); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(RUNTIME).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
