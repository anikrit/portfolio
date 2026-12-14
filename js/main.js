(function () {
  "use strict";

  /* ---------- data (file data, optionally overridden by the admin preview) ---------- */
  var D = window.PORTFOLIO_DATA || {};
  try {
    var o = localStorage.getItem("portfolio_override");
    if (o) D = JSON.parse(o);
  } catch (e) { /* storage blocked or bad JSON: use file data */ }

  var P = D.profile || {};
  var C = D.contact || {};

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  /* allow only http(s), mailto, tel and plain relative paths (no scheme tricks) */
  function url(u) {
    u = String(u == null ? "" : u).trim();
    if (!u) return "";
    if (/^(https?:\/\/|mailto:|tel:)\S*$/i.test(u)) return u;
    if (/^[^:\s]*$/.test(u)) return u;
    return "";
  }
  function set(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }
  function text(id, t) { var el = document.getElementById(id); if (el) el.textContent = t; }
  function arr(a) { return Array.isArray(a) ? a : []; }
  function badge(x, inline) {
    if (!x) return "";
    var label = x.draft ? "DRAFT" : x.sample ? "SAMPLE" : "";
    return label ? '<span class="sample' + (inline ? " inline" : "") + '">' + label + "</span>" : "";
  }
  function tagList(list) { return arr(list).length ? '<div class="tags">' + arr(list).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</div>" : ""; }
  function uniq(list) { return list.filter(function (v, i) { return v && list.indexOf(v) === i; }); }
  function isPlaceholder(s) { return !s || /your-username|you@example|Your /i.test(String(s)); }

  window.PF = { data: D, esc: esc, url: url };

  /* images that fail to load fall back to a placeholder (error events don't bubble, so capture) */
  document.addEventListener("error", function (e) {
    var t = e.target;
    if (t && t.tagName === "IMG") {
      var holder = t.closest(".card-img, .photo-frame");
      if (holder) holder.classList.add("noimg");
    }
  }, true);

  /* ---------- HERO / ABOUT ---------- */
  document.title = (P.name || "Portfolio") + " | " + (P.title || "Cybersecurity Portfolio");
  text("h-name", P.name || "");
  text("h-tagline", P.tagline || "");
  if (P.status) { text("h-status", P.status); var pill = document.getElementById("h-pill"); if (pill) pill.hidden = false; }
  var logo = $("#logo"); if (logo) logo.textContent = (P.name || "me").toLowerCase().replace(/[^a-z0-9]+/g, "") + "@portfolio:~$";
  var cvUrl = url(P.cv);
  ["h-cv", "cv-btn"].forEach(function (id) {
    var a = document.getElementById(id);
    if (a) { if (cvUrl) a.setAttribute("href", cvUrl); else a.style.display = "none"; }
  });

  var photo = $("#a-photo");
  if (photo) {
    if (url(P.photo)) photo.setAttribute("src", url(P.photo)); else photo.parentNode.classList.add("noimg");
  }
  set("a-intro", arr(P.intro).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join(""));
  text("a-obj", P.objective || "");
  set("a-interests", arr(P.interests).map(function (i) { return '<span class="chip">' + esc(i) + "</span>"; }).join(""));
  var facts = arr(P.quickFacts).slice();
  if (P.location) facts.unshift({ label: "Location", value: P.location });
  set("a-facts", facts.map(function (f) { return "<div><dt>" + esc(f.label) + "</dt><dd>" + esc(f.value) + "</dd></div>"; }).join(""));

  set("stats", [
    [arr(D.projects).length, "Projects"],
    [arr(D.certificates).length, "Certificates"],
    [arr(D.writeups).length, "Writeups"],
    [arr(D.skills).reduce(function (n, g) { return n + arr(g.items).length; }, 0), "Skills"]
  ].map(function (s) { return '<div class="stat"><b data-count="' + s[0] + '">0</b><span>' + s[1] + "</span></div>"; }).join(""));

  /* ---------- structured data for search engines ---------- */
  try {
    var sameAs = [C.github, C.linkedin, C.tryhackme, C.hackthebox].filter(function (u) { return u && !isPlaceholder(u); });
    var person = { "@context": "https://schema.org", "@type": "Person", name: isPlaceholder(P.fullName) ? P.name : P.fullName, jobTitle: P.title, description: P.tagline, url: location.href.split("#")[0] };
    if (sameAs.length) person.sameAs = sameAs;
    var ld = document.createElement("script"); ld.type = "application/ld+json"; ld.textContent = JSON.stringify(person);
    document.head.appendChild(ld);
  } catch (e) { /* not essential */ }

  /* ---------- EDUCATION ---------- */
  set("edu-list", arr(D.education).map(function (e) {
    return '<div class="t-item reveal"><h3>' + esc(e.degree) + badge(e, true) + '</h3><div class="org">' + esc(e.institution) +
      (e.university ? " · " + esc(e.university) : "") + '</div><div class="period">' + esc(e.period) +
      (e.semester ? " · " + esc(e.semester) : "") + "</div>" + (e.details ? "<p>" + esc(e.details) + "</p>" : "") + "</div>";
  }).join("") || '<p class="empty">// add education in data/data.js</p>');

  /* ---------- SKILLS ---------- */
  set("skill-list", arr(D.skills).map(function (g) {
    return '<div class="skill-box reveal"><h3>' + esc(g.group) + "</h3>" + arr(g.items).map(function (s) {
      var lv = Math.max(0, Math.min(100, Number(s.level) || 0));
      return '<div class="skill"><div class="skill-top"><span>' + esc(s.name) + "</span><em>" + lv + '%</em></div><div class="bar"><i data-w="' + lv + '"></i></div></div>';
    }).join("") + "</div>";
  }).join(""));

  /* ---------- shared card + filter helpers ---------- */
  function initial(s) { return esc(String(s || "?").trim().charAt(0).toUpperCase()); }
  function cardImg(src, label) {
    return '<div class="card-img' + (url(src) ? "" : " noimg") + '">' + (url(src) ? '<img loading="lazy" src="' + esc(url(src)) + '" alt="' + esc(label) + '">' : "") + '<span class="ph">' + initial(label) + "</span></div>";
  }
  function buildFilters(id, cats, onPick) {
    var box = document.getElementById(id);
    if (!box) return;
    if (cats.length < 2) { box.style.display = "none"; return; }
    box.innerHTML = ["All"].concat(cats).map(function (c, i) { return '<button type="button" class="filter' + (i === 0 ? " on" : "") + '" aria-pressed="' + (i === 0) + '" data-cat="' + esc(c) + '">' + esc(c) + "</button>"; }).join("");
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".filter"); if (!b) return;
      $$(".filter", box).forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      onPick(b.getAttribute("data-cat"));
    });
  }

  /* ---------- PROJECTS ---------- */
  var projects = arr(D.projects);
  function renderProjects(cat) {
    var list = projects.map(function (p, i) { return { p: p, i: i }; }).filter(function (x) { return cat === "All" || x.p.category === cat; });
    set("proj-list", list.map(function (x) {
      var p = x.p;
      return '<button type="button" class="card" data-proj="' + x.i + '">' + badge(p) + cardImg(p.image, p.title) +
        '<div class="card-body"><span class="cat">' + esc(p.category) + "</span><h3>" + esc(p.title) + "</h3><p>" + esc(p.summary) + "</p>" + tagList(p.tech) + '<span class="more">View details →</span></div></button>';
    }).join("") || '<p class="empty">// no projects in this category</p>');
  }
  buildFilters("proj-filters", uniq(projects.map(function (p) { return p.category; })), renderProjects);
  renderProjects("All");

  /* ---------- CERTIFICATES ---------- */
  var certs = arr(D.certificates);
  function renderCerts(cat) {
    var list = certs.map(function (c, i) { return { c: c, i: i }; }).filter(function (x) { return cat === "All" || x.c.category === cat; });
    set("cert-list", list.map(function (x) {
      var c = x.c;
      return '<button type="button" class="card" data-cert="' + x.i + '">' + badge(c) + cardImg(c.image, c.name) +
        '<div class="card-body"><span class="cat">' + esc(c.category) + "</span><h3>" + esc(c.name) + '</h3><span class="cert-meta">' + esc(c.issuer) + (c.date ? " · " + esc(c.date) : "") + "</span></div></button>";
    }).join("") || '<p class="empty">// no certificates in this category</p>');
  }
  buildFilters("cert-filters", uniq(certs.map(function (c) { return c.category; })), renderCerts);
  renderCerts("All");

  /* ---------- WRITEUPS (search + filter + dedicated pages) ---------- */
  var writeups = arr(D.writeups), wuCat = "All", wuQuery = "";
  function slugOk(s) { return /^[a-z0-9][a-z0-9-]{0,80}$/.test(String(s || "")); }
  function renderWriteups() {
    var q = wuQuery.toLowerCase();
    var list = writeups.filter(function (w) {
      if (wuCat !== "All" && w.category !== wuCat) return false;
      if (!q) return true;
      return [w.title, w.category, w.summary].concat(arr(w.tools)).join(" ").toLowerCase().indexOf(q) !== -1;
    });
    set("wu-list", list.map(function (w) {
      var href = slugOk(w.slug) ? "writeup.html?w=" + w.slug : url(w.link);
      var ext = !slugOk(w.slug) && href;
      var inner = badge(w) + '<div class="card-body"><span class="cat">' + esc(w.category) + (w.date ? " · " + esc(w.date) : "") + "</span><h3>" + esc(w.title) + "</h3><p>" + esc(w.summary) + "</p>" + tagList(w.tools) +
        (href ? '<span class="more">Read writeup →</span>' : '<span class="cert-meta">Writeup coming soon</span>') + "</div>";
      return href ? '<a class="card" href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + inner + "</a>" : '<div class="card static">' + inner + "</div>";
    }).join("") || '<p class="empty">// no writeups match your search</p>');
  }
  buildFilters("wu-filters", uniq(writeups.map(function (w) { return w.category; })), function (c) { wuCat = c; renderWriteups(); });
  var wuSearch = document.getElementById("wu-search");
  if (wuSearch) {
    if (writeups.length < 3) wuSearch.style.display = "none";
    wuSearch.addEventListener("input", function () { wuQuery = wuSearch.value.trim(); renderWriteups(); });
  }
  renderWriteups();

  /* ---------- EXPERIENCE ---------- */
  var ex = D.experience || {};
  set("exp-profiles", arr(ex.profiles).map(function (p) {
    var u = url(p.url);
    return '<a class="plat reveal" target="_blank" rel="noopener noreferrer" href="' + esc(u || "#") + '"><b>' + esc(p.platform) + "</b><span>@" + esc(p.handle) + "</span><small>" + esc(p.stat) + "</small></a>";
  }).join(""));
  set("exp-timeline", arr(ex.timeline).map(function (t) {
    return '<div class="t-item reveal"><h3>' + esc(t.role) + badge(t, true) + '</h3><div class="org">' + esc(t.org) + '</div><div class="period">' + esc(t.period) + "</div><p>" + esc(t.details) + "</p></div>";
  }).join(""));

  /* ---------- ACHIEVEMENTS ---------- */
  set("ach-list", arr(D.achievements).map(function (a) {
    return '<div class="card static ach reveal">' + badge(a) + '<span class="yr">' + esc(a.year) + "</span><h3>" + esc(a.title) + "</h3><p>" + esc(a.detail) + "</p></div>";
  }).join("") || '<p class="empty">// add achievements in data/data.js</p>');

  /* ---------- CONTACT ---------- */
  var rows = [["email", C.email, C.email ? "mailto:" + C.email : ""], ["github", C.github, C.github], ["linkedin", C.linkedin, C.linkedin],
    ["tryhackme", C.tryhackme, C.tryhackme], ["hackthebox", C.hackthebox, C.hackthebox], ["phone", C.phone, C.phone ? "tel:" + String(C.phone).replace(/\s+/g, "") : ""], ["location", C.location, ""]];
  set("contact-list", rows.filter(function (r) { return r[1]; }).map(function (r) {
    var href = url(r[2]);
    var label = String(r[1]).replace(/^https?:\/\/(www\.)?/, "");
    return "<li><b>" + r[0] + "</b>" + (href ? '<a target="_blank" rel="noopener noreferrer" href="' + esc(href) + '">' + esc(label) + "</a>" : "<span>" + esc(label) + "</span>") + "</li>";
  }).join(""));
  text("f-text", "© " + new Date().getFullYear() + " " + (!isPlaceholder(P.fullName) ? P.fullName : P.name || "") + ". Built by hand.");

  var form = document.getElementById("contact-form");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!C.email) return;
    var f = new FormData(form);
    var subject = "Portfolio message from " + f.get("name");
    var body = f.get("message") + "\n\n— " + f.get("name") + " (" + f.get("email") + ")";
    window.location.href = "mailto:" + C.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  });

  /* ---------- MODAL ---------- */
  var modal = document.getElementById("modal"), mbody = document.getElementById("modal-body"), lastFocus = null;
  function openModal(html) {
    lastFocus = document.activeElement;
    mbody.innerHTML = html;
    modal.classList.add("open"); modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $$("#modal-body img.big").forEach(function (im) { im.addEventListener("error", function () { im.remove(); }); });
    var x = document.getElementById("modal-x"); if (x) x.focus();
  }
  function closeModal() {
    modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.getElementById("modal-x").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("open")) closeModal(); });
  window.PF.openModal = openModal;

  function link(label, u) { u = url(u); return u ? '<a class="btn" target="_blank" rel="noopener noreferrer" href="' + esc(u) + '">' + label + "</a> " : ""; }

  document.addEventListener("click", function (e) {
    var pb = e.target.closest("[data-proj]");
    if (pb) {
      var p = projects[Number(pb.getAttribute("data-proj"))]; if (!p) return;
      openModal((url(p.image) ? '<img class="big" src="' + esc(url(p.image)) + '" alt="' + esc(p.title) + '">' : "") +
        '<span class="cat">' + esc(p.category) + "</span><h3>" + esc(p.title) + badge(p, true) + "</h3><p>" + esc(p.description) + "</p>" + tagList(p.tech) +
        (p.learned ? "<h4>What I learned</h4><p>" + esc(p.learned) + "</p>" : "") + link("GitHub →", p.github) + link("Live demo →", p.demo));
      return;
    }
    var cb = e.target.closest("[data-cert]");
    if (cb) {
      var c = certs[Number(cb.getAttribute("data-cert"))]; if (!c) return;
      openModal((url(c.image) ? '<img class="big" src="' + esc(url(c.image)) + '" alt="' + esc(c.name) + '">' : "") +
        '<span class="cat">' + esc(c.category) + "</span><h3>" + esc(c.name) + badge(c, true) + "</h3><p>" + esc(c.issuer) + (c.date ? " · " + esc(c.date) : "") + "</p>" +
        link("Verify certificate →", c.verify) + link("Open PDF →", c.pdf));
    }
  });

  /* ---------- NAV ---------- */
  var burger = document.getElementById("burger"), navEl = $(".nav nav");
  burger.addEventListener("click", function () {
    var open = navEl.classList.toggle("open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("#menu a, #logo").forEach(function (a) { a.addEventListener("click", function () { navEl.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });

  var bar = document.getElementById("progress"), toTop = document.getElementById("to-top");
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    if (toTop) toTop.classList.toggle("show", h.scrollTop > 700);
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* active link highlighting */
  var links = $$("#menu a"), secs = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) {
          var id = "#" + en.target.id;
          links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(function (s) { if (s) spy.observe(s); });
  }

  /* cursor-following glow on cards */
  document.addEventListener("pointermove", function (e) {
    var el = e.target.closest && e.target.closest(".card, .skill-box, .plat");
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (e.clientX - r.left) + "px");
    el.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });

  /* ---------- reveal on scroll, skill bars, counters ---------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function countUp(el) {
    var n = Number(el.getAttribute("data-count")) || 0, t0 = null;
    if (!n) { el.textContent = "0"; return; }
    function step(ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / 900); el.textContent = Math.round(n * k); if (k < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  function reveal(el) {
    el.classList.add("in");
    $$(".bar i", el).forEach(function (b) { b.style.width = b.getAttribute("data-w") + "%"; });
  }
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    $$(".reveal").forEach(reveal);
  }
  $$("[data-count]").forEach(function (el) { if (reduce) el.textContent = el.getAttribute("data-count"); else countUp(el); });

  /* ---------- typed roles ---------- */
  var roles = arr(P.roles).length ? P.roles : [P.title || ""];
  var tEl = document.getElementById("typed"), ri = 0, ci = 0, del = false;
  function tick() {
    var word = roles[ri];
    if (reduce) { tEl.textContent = word; return; }
    ci += del ? -1 : 1;
    tEl.textContent = word.slice(0, ci);
    var delay = del ? 35 : 75;
    if (!del && ci === word.length) { del = true; delay = 1500; }
    else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; delay = 350; }
    setTimeout(tick, delay);
  }
  tick();

  /* ---------- hero terminal (static) ---------- */
  var term = document.getElementById("term-body");
  if (term) {
    var skills = arr(D.skills).reduce(function (a, g) { return a.concat(arr(g.items).map(function (s) { return s.name; })); }, []).slice(0, 4).join(", ");
    term.innerHTML =
      '<span class="g">bri@kali</span>:<span class="b">~</span>$ cat about.txt\n' + esc(P.title || "") + "\n\n" +
      '<span class="g">bri@kali</span>:<span class="b">~</span>$ ls skills/\n' + esc(skills) + "...\n\n" +
      '<span class="g">bri@kali</span>:<span class="b">~</span>$ ./status.sh\n<span class="m">[+]</span> CTF challenges ...... solving\n<span class="m">[+]</span> Labs ................. running\n<span class="m">[+]</span> Learning ............. always\n\n' +
      '<span class="g">bri@kali</span>:<span class="b">~</span>$ <span class="cursor" style="height:1em"></span>';
  }

  /* ---------- subtle matrix background (dark theme, wide screens only) ---------- */
  var cv = document.getElementById("bg");
  if (cv && cv.getContext && !reduce && window.innerWidth > 700) {
    var cx = cv.getContext("2d"), cols, drops, fs = 16, chars = "01{}[]<>/\\$#%&*+=ABCDEF";
    var resize = function () {
      cv.width = window.innerWidth; cv.height = window.innerHeight;
      cols = Math.ceil(cv.width / fs); drops = [];
      for (var i = 0; i < cols; i++) drops[i] = Math.random() * -50;
    };
    resize(); window.addEventListener("resize", resize);
    var last = 0;
    var draw = function (ts) {
      requestAnimationFrame(draw);
      if (document.hidden || ts - last < 70) return;
      if (document.documentElement.getAttribute("data-theme") === "light") return;
      last = ts;
      cx.fillStyle = "rgba(7,11,16,0.12)"; cx.fillRect(0, 0, cv.width, cv.height);
      cx.fillStyle = "#3ddc97"; cx.font = fs + "px monospace";
      for (var i = 0; i < cols; i++) {
        cx.fillText(chars.charAt(Math.floor(Math.random() * chars.length)), i * fs, drops[i] * fs);
        if (drops[i] * fs > cv.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    };
    requestAnimationFrame(draw);
  }
})();
