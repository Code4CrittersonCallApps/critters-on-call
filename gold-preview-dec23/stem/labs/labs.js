
/* Free STEM Labs: outside links (shop pages) open only after the STEM on Call grown-up check.
   Same math check and same 15-minute session flag (sessionStorage "stem:parent_until") as the STEM on Call app. */
(function () {
  var KEY = "stem:parent_until", MS = 15 * 60 * 1000;
  var gate = document.getElementById("pgate"), q = document.getElementById("pg-q"), inp = document.getElementById("pg-in"), err = document.getElementById("pg-err");
  var ans = 0, pending = null;
  function isParent() { try { return Date.now() < parseInt(sessionStorage.getItem(KEY) || "0", 10); } catch (e) { return false; } }
  function setParent() { try { sessionStorage.setItem(KEY, String(Date.now() + MS)); } catch (e) {} }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function newQ() { var a = rnd(12, 19), b = rnd(4, 9), c = rnd(11, 39); ans = a * b + c; q.textContent = a + " \u00d7 " + b + " + " + c + " = ?"; inp.value = ""; }
  function close() { gate.hidden = true; document.body.classList.remove("sheet-open"); pending = null; }
  function open(a) { pending = a; newQ(); err.hidden = true; gate.hidden = false; document.body.classList.add("sheet-open"); setTimeout(function () { try { inp.focus(); } catch (e) {} }, 40); }
  function go(a) { var href = a.href, t = a.getAttribute("target"); if (t === "_blank") window.open(href, "_blank", "noopener"); else location.href = href; }
  if (!gate) return;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-outside]");
    if (!a || isParent()) return;
    e.preventDefault(); open(a);
  });
  document.getElementById("pg-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (parseInt(inp.value, 10) === ans) { setParent(); var a = pending; close(); if (a) go(a); }
    else { err.hidden = false; newQ(); }
  });
  document.getElementById("pg-cancel").addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !gate.hidden) close(); });
})();
