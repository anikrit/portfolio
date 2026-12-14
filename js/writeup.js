(function () {
  "use strict";

  var D = window.PORTFOLIO_DATA || {};
  try { var o = localStorage.getItem("portfolio_override"); if (o) D = JSON.parse(o); } catch (e) { /* use file data */ }
  var P = D.profile || {};
  var list = Array.isArray(D.writeups) ? D.writeups : [];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var root = document.getElementById("article");
  var slug = new URLSearchParams(location.search).get("w") || "";
  var logo = document.getElementById("logo");
  if (logo) logo.textContent = (P.name || "me").toLowerCase().replace(/[^a-z0-9]+/g, "") + "@portfolio:~$";

  function fail(title, msg) {
    document.title = title + " | " + (P.name || "Portfolio");
    root.innerHTML = '<a class="back" href="index.html#writeups">← All writeups</a><h1>' + esc(title) + '</h1><div class="err-box">' + msg + "</div>";
  }

  if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(slug)) {
    return fail("Writeup not found", "<p>That writeup link is not valid. <a href=\"index.html#writeups\">Go back to the list</a>.</p>");
  }

  var meta = list.filter(function (w) { return w.slug === slug; })[0] || {};

  fetch("writeups/" + slug + ".md", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
    .then(function (md) {
      var res = window.PFMarkdown.render(md);
      var words = md.split(/\s+/).filter(Boolean).length;
      var mins = Math.max(1, Math.round(words / 200));
      var title = meta.title || slug.replace(/-/g, " ");
      document.title = title + " | " + (P.name || "Portfolio");
      var desc = document.querySelector('meta[name="description"]');
      if (desc && meta.summary) desc.setAttribute("content", meta.summary);

      var toc = res.headings.filter(function (h) { return h.level <= 3; });
      var tocHtml = toc.length >= 3 ? '<nav class="toc" aria-label="On this page"><b>On this page</b><ol>' +
        toc.map(function (h) { return '<li class="' + (h.level === 3 ? "sub" : "") + '"><a href="#' + h.id + '">' + esc(h.text) + "</a></li>"; }).join("") + "</ol></nav>" : "";

      var tags = (meta.tools || []).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("");
      var idx = list.findIndex ? list.findIndex(function (w) { return w.slug === slug; }) : -1;
      var next = idx >= 0 ? list.slice(idx + 1).concat(list.slice(0, idx)).filter(function (w) { return w.slug && /^[a-z0-9][a-z0-9-]{0,80}$/.test(w.slug) && w.slug !== slug; })[0] : null;

      root.innerHTML =
        '<a class="back" href="index.html#writeups">← All writeups</a>' +
        "<h1>" + esc(title) + "</h1>" +
        '<div class="a-meta">' + (meta.category ? '<span class="cat">' + esc(meta.category) + "</span>" : "") +
        (meta.date ? "<span>" + esc(meta.date) + "</span>" : "") + "<span>" + mins + " min read</span></div>" +
        (tags ? '<div class="tags" style="padding:0">' + tags + "</div>" : "") +
        tocHtml +
        '<div class="prose">' + res.html + "</div>" +
        '<div class="a-foot"><a class="btn" href="index.html#writeups">← All writeups</a>' +
        (next ? '<a class="btn ghost" href="writeup.html?w=' + next.slug + '">Next: ' + esc(next.title) + " →</a>" : "") + "</div>";
    })
    .catch(function (err) {
      var local = location.protocol === "file:";
      fail("Couldn't load this writeup",
        "<p>The file <code>writeups/" + esc(slug) + ".md</code> could not be loaded (" + esc(err.message) + ").</p>" +
        (local ? "<p>You opened the page straight from your disk, and browsers block that. Run a local server instead:</p><p><code>cd portfolio &amp;&amp; python3 -m http.server 8000</code></p><p>Then open <code>http://localhost:8000</code>.</p>"
               : "<p>Check that the file exists in the <code>writeups/</code> folder and that its name matches the <code>slug</code> in <code>data/data.js</code>.</p>"));
    });

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".copy");
    if (!b) return;
    var code = b.parentNode.querySelector("code");
    if (!code) return;
    var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1400); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code.textContent).then(done, function () { b.textContent = "Press Ctrl+C"; });
    else { var r = document.createRange(); r.selectNodeContents(code); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = "Selected"; }
  });
})();
