/* Light / dark theme toggle, shared by every page. */
(function () {
  "use strict";
  var root = document.documentElement;

  function current() { return root.getAttribute("data-theme") === "light" ? "light" : "dark"; }

  function apply(t) {
    if (t === "light") root.setAttribute("data-theme", "light"); else root.removeAttribute("data-theme");
    try { localStorage.setItem("theme", t); } catch (e) { /* storage blocked: still works for this visit */ }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "light" ? "#f4f7fb" : "#070b10");
    var btn = document.getElementById("theme-btn");
    if (btn) {
      btn.textContent = t === "light" ? "☾" : "☀";
      btn.setAttribute("aria-label", t === "light" ? "Switch to dark theme" : "Switch to light theme");
    }
  }

  window.PFTheme = {
    get: current,
    set: apply,
    toggle: function () { var n = current() === "light" ? "dark" : "light"; apply(n); return n; }
  };

  var btn = document.getElementById("theme-btn");
  if (btn) btn.addEventListener("click", function () { window.PFTheme.toggle(); });
  apply(current());
})();
