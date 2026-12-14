/* Interactive terminal. Every answer comes from data/data.js, so it stays in sync with the site. */
(function () {
  "use strict";
  var PF = window.PF;
  var out = document.getElementById("t-out");
  var input = document.getElementById("t-input");
  var form = document.getElementById("t-form");
  var hintBox = document.getElementById("t-hints");
  if (!PF || !out || !input || !form) return;

  var D = PF.data, esc = PF.esc, safeUrl = PF.url;
  var P = D.profile || {}, C = D.contact || {};
  var PROMPT = "visitor@portfolio:~$";
  var history = [], hIdx = 0;

  function arr(a) { return Array.isArray(a) ? a : []; }
  function pad(s, n) { s = String(s); while (s.length < n) s += " "; return s; }
  function line(html) {
    var d = document.createElement("div");
    d.className = "ln";
    d.innerHTML = html === "" ? "&nbsp;" : html;
    out.appendChild(d);
    out.scrollTop = out.scrollHeight;
  }
  function say(text) { line(esc(text)); }
  function head(text) { line('<span class="g">' + esc(text) + "</span>"); }
  function a(u, label) {
    var s = safeUrl(u);
    return s ? '<a href="' + esc(s) + '" target="_blank" rel="noopener noreferrer">' + esc(label || u) + "</a>" : esc(label || u);
  }
  function slugOk(s) { return /^[a-z0-9][a-z0-9-]{0,80}$/.test(String(s || "")); }

  var SECTIONS = ["home", "about", "education", "skills", "projects", "certificates", "writeups", "experience", "achievements", "terminal", "cv", "contact"];
  var FILES = {
    "about.txt": function () { arr(P.intro).forEach(say); say(""); say("Objective: " + (P.objective || "")); },
    "skills.txt": function () { cmds.skills.run([]); },
    "contact.txt": function () { cmds.contact.run([]); },
    "projects.txt": function () { cmds.projects.run([]); },
    "readme.md": function () { say("# " + (P.name || "Portfolio")); say(P.tagline || ""); say("Type 'help' to see what you can do here."); }
  };

  /* tiny built-in challenge for visitors */
  var SECRET = "welcome_to_my_portfolio";
  var ENC = (typeof btoa === "function") ? btoa(SECRET) : SECRET;

  var cmds = {
    help: { d: "show this list", run: function () {
      head("Available commands");
      Object.keys(cmds).filter(function (k) { return !cmds[k].hide; }).forEach(function (k) { say("  " + pad(k, 13) + cmds[k].d); });
      say("");
      say("Tips: Tab completes, ↑/↓ browse history, Ctrl+L clears.");
    } },
    whoami: { d: "who am I?", run: function () { say((P.name || "") + " — " + (P.title || "")); if (P.location) say("Location: " + P.location); } },
    about: { d: "short bio and objective", run: function () { arr(P.intro).forEach(function (p) { say(p); say(""); }); head("Objective"); say(P.objective || ""); } },
    skills: { d: "tools and technologies", run: function () {
      arr(D.skills).forEach(function (g) { head(g.group); say("  " + arr(g.items).map(function (s) { return s.name; }).join(", ")); });
    } },
    projects: { d: "list projects (projects <n> for details)", run: function (args) {
      var list = arr(D.projects);
      var n = parseInt(args[0], 10);
      if (n >= 1 && n <= list.length) {
        var p = list[n - 1];
        head(p.title + "  [" + (p.category || "") + "]");
        say(p.description || p.summary || "");
        if (arr(p.tech).length) say("Tech: " + p.tech.join(", "));
        if (p.learned) say("Learned: " + p.learned);
        if (safeUrl(p.github)) line("GitHub: " + a(p.github));
        if (safeUrl(p.demo)) line("Demo: " + a(p.demo));
        return;
      }
      if (!list.length) return say("No projects yet.");
      list.forEach(function (p, i) { say("[" + (i + 1) + "] " + pad(p.title, 38) + (p.category || "")); });
      say(""); say("Run 'projects <number>' for details.");
    } },
    writeups: { d: "CTF writeups (open <slug> to read)", run: function () {
      var list = arr(D.writeups);
      if (!list.length) return say("No writeups yet.");
      list.forEach(function (w) {
        say("• " + w.title + "  [" + (w.category || "") + "]");
        if (slugOk(w.slug)) say("    open " + w.slug);
      });
    } },
    certs: { d: "certificates", run: function () {
      var list = arr(D.certificates);
      if (!list.length) return say("No certificates yet.");
      list.forEach(function (c) { say("• " + pad(c.name, 42) + (c.issuer || "") + (c.date ? "  " + c.date : "")); });
    } },
    education: { d: "education", run: function () {
      arr(D.education).forEach(function (e) { head(e.degree || ""); say("  " + (e.institution || "") + (e.period ? " · " + e.period : "")); });
    } },
    experience: { d: "practical experience", run: function () {
      var ex = D.experience || {};
      arr(ex.profiles).forEach(function (p) { line("• " + esc(p.platform) + ": " + a(p.url, "@" + p.handle) + (p.stat ? " — " + esc(p.stat) : "")); });
      arr(ex.timeline).forEach(function (t) { say("• " + t.role + " (" + (t.period || "") + ")"); });
    } },
    achievements: { d: "awards and milestones", run: function () {
      var list = arr(D.achievements);
      if (!list.length) return say("Nothing here yet.");
      list.forEach(function (x) { say("• " + (x.year ? x.year + "  " : "") + x.title + " — " + (x.detail || "")); });
    } },
    contact: { d: "how to reach me", run: function () {
      if (C.email) line(pad("email", 11) + a("mailto:" + C.email, C.email));
      ["github", "linkedin", "tryhackme", "hackthebox"].forEach(function (k) { if (C[k]) line(pad(k, 11) + a(C[k], String(C[k]).replace(/^https?:\/\/(www\.)?/, ""))); });
      if (C.location) say(pad("location", 11) + C.location);
    } },
    ls: { d: "list files", run: function () { say(Object.keys(FILES).join("   ")); } },
    cat: { d: "read a file (try: cat about.txt)", run: function (args) {
      var f = (args[0] || "").toLowerCase();
      if (!f) return say("usage: cat <file>   (see 'ls')");
      if (FILES[f]) FILES[f](); else say("cat: " + f + ": No such file or directory");
    } },
    open: { d: "jump to a section or open a writeup", run: function (args) {
      var t = (args[0] || "").toLowerCase();
      if (!t) return say("usage: open <section|writeup-slug>   sections: " + SECTIONS.join(", "));
      var w = arr(D.writeups).filter(function (x) { return x.slug === t && slugOk(t); })[0];
      if (w) { say("Opening " + w.title + "..."); setTimeout(function () { window.location.href = "writeup.html?w=" + t; }, 350); return; }
      if (SECTIONS.indexOf(t) !== -1) { say("Jumping to #" + t + "..."); window.location.hash = t; return; }
      say("open: '" + t + "' not found. Try 'writeups' or a section name.");
    } },
    theme: { d: "switch theme (theme light|dark)", run: function (args) {
      if (!window.PFTheme) return say("Theme switcher not available.");
      var t = (args[0] || "").toLowerCase();
      if (t === "light" || t === "dark") window.PFTheme.set(t); else window.PFTheme.toggle();
      say("Theme: " + window.PFTheme.get());
    } },
    ctf: { d: "a tiny challenge for you", run: function () {
      head("Mini challenge");
      say("Decode this string, then submit it with:  flag <answer>");
      say("");
      say("    " + ENC);
      say("");
      say("Hint: it's a very common encoding. In a real terminal: echo '" + ENC + "' | base64 -d");
    } },
    flag: { d: "submit the answer to 'ctf'", run: function (args) {
      var guess = (args[0] || "").trim();
      if (!guess) return say("usage: flag <answer>");
      if (guess.toLowerCase() === SECRET) line('<span class="g">Correct!</span> Nice work. Now go read my writeups ↑  (type: writeups)');
      else line('<span class="r">Not quite.</span> Try again, or type ctf to see the challenge.');
    } },
    nmap: { d: "scan this site (just for fun)", run: function () {
      say("Starting Nmap scan of portfolio.local (127.0.0.1)");
      say("PORT      STATE     SERVICE");
      say("22/tcp    filtered  ssh");
      say("80/tcp    open      http");
      say("443/tcp   open      https");
      say("");
      say("It's a static site: nothing to exploit here. Responsible disclosure is still appreciated :)");
    } },
    history: { d: "command history", run: function () { history.forEach(function (h, i) { say(pad(String(i + 1), 4) + h); }); if (!history.length) say("(empty)"); } },
    date: { d: "current date", run: function () { say(new Date().toString()); } },
    echo: { d: "print text", run: function (args, raw) { say(raw.replace(/^\s*echo\s?/i, "")); } },
    clear: { d: "clear the screen", run: function () { out.innerHTML = ""; } },
    sudo: { hide: true, d: "", run: function () { say("visitor is not in the sudoers file. This incident will be reported."); } },
    rm: { hide: true, d: "", run: function () { say("rm: permission denied. Nice try."); } },
    exit: { hide: true, d: "", run: function () { say("There is no escape. (You can scroll up, though.)"); } },
    banner: { hide: true, d: "", run: function () { welcome(); } }
  };

  function welcome() {
    line('<span class="g">Welcome to ' + esc(P.name || "my") + "'s portfolio terminal.</span>");
    say("Type 'help' to see commands, or click one below.");
    say("");
  }

  function run(raw) {
    line('<span class="g">' + PROMPT + '</span> <span class="cmd">' + esc(raw) + "</span>");
    var cmdline = raw.trim();
    if (!cmdline) return;
    history.push(cmdline); hIdx = history.length;
    var parts = cmdline.split(/\s+/), name = parts[0].toLowerCase(), args = parts.slice(1);
    var c = Object.prototype.hasOwnProperty.call(cmds, name) ? cmds[name] : null;
    if (c) c.run(args, cmdline);
    else line('<span class="r">' + esc(name) + ': command not found.</span> Type <span class="y">help</span>.');
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = input.value;
    input.value = "";
    run(v);
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (hIdx > 0) { hIdx--; input.value = history[hIdx]; }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIdx < history.length - 1) { hIdx++; input.value = history[hIdx]; } else { hIdx = history.length; input.value = ""; }
    } else if (e.key === "Tab") {
      e.preventDefault();
      var v = input.value.trim().toLowerCase();
      if (!v || v.indexOf(" ") !== -1) return;
      var m = Object.keys(cmds).filter(function (k) { return !cmds[k].hide && k.indexOf(v) === 0; });
      if (m.length === 1) input.value = m[0] + " ";
      else if (m.length > 1) { line('<span class="g">' + PROMPT + "</span> " + esc(v)); say(m.join("   ")); }
    } else if (e.key.toLowerCase() === "l" && e.ctrlKey) {
      e.preventDefault(); out.innerHTML = "";
    }
  });

  out.addEventListener("click", function () {
    var sel = window.getSelection && window.getSelection().toString();
    if (!sel) input.focus({ preventScroll: true });
  });

  if (hintBox) {
    ["help", "about", "skills", "projects", "writeups", "contact", "ctf", "theme"].forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = c;
      b.addEventListener("click", function () { run(c); input.focus({ preventScroll: true }); });
      hintBox.appendChild(b);
    });
  }

  welcome();
})();
