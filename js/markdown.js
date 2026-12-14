/* Small, safe Markdown renderer for writeups (no dependencies).
   Supports: headings, paragraphs, **bold**, *italic*, `code`, fenced code blocks,
   lists (nested), blockquotes, tables, links, images, horizontal rules.
   All text is HTML-escaped first, so writeups cannot inject scripts. */
(function () {
  "use strict";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* only http(s), mailto, #anchors and plain relative paths are allowed */
  function safeHref(u) {
    u = String(u || "").trim();
    if (/^(https?:\/\/|mailto:)\S*$/i.test(u)) return u;
    if (/^[^:\s]*$/.test(u)) return u;
    return "";
  }

  function inline(raw) {
    var codes = [];
    var s = String(raw).replace(/`([^`]+)`/g, function (_, c) { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
    s = esc(s);
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (m, alt, src) {
      var u = safeHref(src);
      return u ? '<img loading="lazy" src="' + u + '" alt="' + alt + '">' : m;
    });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, label, href) {
      var u = safeHref(href);
      if (!u) return m;
      var ext = /^https?:/i.test(u);
      return '<a href="' + u + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + label + "</a>";
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
    s = s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return "<code>" + esc(codes[Number(i)]) + "</code>"; });
    return s;
  }

  var LIST = /^(\s*)([-*+]|\d+\.)\s+(.*)$/;
  var HR = /^\s*([-*_])(\s*\1){2,}\s*$/;
  var FENCE = /^```\s*([\w+#.-]*)\s*$/;
  var TABLE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

  function parseList(lines, start) {
    var first = lines[start].match(LIST);
    var base = first[1].length, ordered = /\d/.test(first[2]), items = [], i = start;
    while (i < lines.length) {
      var m = lines[i].match(LIST);
      if (!m) break;
      var ind = m[1].length;
      if (ind < base) break;
      if (ind > base) {
        var sub = parseList(lines, i);
        if (items.length) items[items.length - 1] += sub.html; else items.push(sub.html);
        i = sub.next;
        continue;
      }
      items.push(inline(m[3]));
      i++;
    }
    var tag = ordered ? "ol" : "ul";
    return { html: "<" + tag + ">" + items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</" + tag + ">", next: i };
  }

  function cells(line) {
    return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(function (c) { return c.trim(); });
  }

  function slugify(t, used) {
    var base = String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section";
    var s = base, n = 2;
    while (used[s]) s = base + "-" + n++;
    used[s] = true;
    return s;
  }

  function blocks(lines, ctx) {
    var html = [], i = 0;
    while (i < lines.length) {
      var l = lines[i], m;

      if ((m = l.match(FENCE))) {
        var buf = []; i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) { buf.push(lines[i]); i++; }
        i++;
        html.push('<pre>' + (m[1] ? '<span class="lang">' + esc(m[1]) + "</span>" : "") + '<button class="copy" type="button">Copy</button><code>' + esc(buf.join("\n")) + "</code></pre>");
        continue;
      }
      if (/^\s*$/.test(l)) { i++; continue; }

      if ((m = l.match(/^(#{1,4})\s+(.+?)\s*#*\s*$/))) {
        var level = m[1].length === 1 ? 2 : m[1].length;
        var id = slugify(m[2].replace(/[`*]/g, ""), ctx.used);
        ctx.headings.push({ level: level, id: id, text: m[2].replace(/[`*]/g, "") });
        html.push("<h" + level + ' id="' + id + '">' + inline(m[2]) + "</h" + level + ">");
        i++; continue;
      }
      if (HR.test(l)) { html.push("<hr>"); i++; continue; }

      if (/^\s*>/.test(l)) {
        var q = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) { q.push(lines[i].replace(/^\s*>\s?/, "")); i++; }
        html.push("<blockquote>" + blocks(q, ctx) + "</blockquote>");
        continue;
      }
      if (LIST.test(l)) { var r = parseList(lines, i); html.push(r.html); i = r.next; continue; }

      if (l.indexOf("|") !== -1 && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1])) {
        var head = cells(l), rows = []; i += 2;
        while (i < lines.length && lines[i].indexOf("|") !== -1 && !/^\s*$/.test(lines[i])) { rows.push(cells(lines[i])); i++; }
        html.push("<table><thead><tr>" + head.map(function (c) { return "<th>" + inline(c) + "</th>"; }).join("") + "</tr></thead><tbody>" +
          rows.map(function (rw) { return "<tr>" + rw.map(function (c) { return "<td>" + inline(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>");
        continue;
      }

      var p = [];
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !FENCE.test(lines[i]) && !/^(#{1,4})\s+/.test(lines[i]) && !/^\s*>/.test(lines[i]) && !LIST.test(lines[i]) && !HR.test(lines[i])) {
        p.push(lines[i].trim()); i++;
      }
      if (p.length) html.push("<p>" + inline(p.join(" ")) + "</p>");
      else i++;
    }
    return html.join("\n");
  }

  window.PFMarkdown = {
    render: function (md) {
      var ctx = { headings: [], used: {} };
      var html = blocks(String(md).replace(/\r\n?/g, "\n").split("\n"), ctx);
      return { html: html, headings: ctx.headings };
    }
  };
})();
