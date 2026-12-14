window.addEventListener('load', function () {
  var data = window.PORTFOLIO_DATA, p = data.profile;
  var h1 = document.querySelector('h1');
  if (!h1) return;
  function css(el, text) { el.style.cssText += ';' + text; }

  // night sky, no falling code
  css(document.body, 'background:radial-gradient(ellipse at 50% 0,#1b2452,transparent 60%),#05081a');
  document.querySelectorAll('canvas').forEach(function (c) { c.style.display = 'none'; });

  // green accents become purple
  [].forEach.call(document.styleSheets, function (sheet) {
    try {
      [].forEach.call(sheet.cssRules, function (rule) {
        [].forEach.call(rule.style || [], function (n) {
          var m = n.indexOf('--') === 0 && rule.style.getPropertyValue(n).trim().match(/^#(\w\w)(\w\w)(\w\w)$/);
          if (!m) return;
          var r = parseInt(m[1], 16), g = parseInt(m[2], 16), b = parseInt(m[3], 16);
          if (g > 120 && g > r * 1.4 && g > b * 1.1) document.documentElement.style.setProperty(n, '#c4a6ff');
        });
      });
    } catch (e) {}
  });

  // find the left column and hide the small terminal beside it
  var col = h1.parentElement;
  while (col.parentElement && col.parentElement.textContent.indexOf('about.txt') < 0) col = col.parentElement;
  var row = col.parentElement;
  [].forEach.call(row.children, function (c) { if (c !== col) c.style.display = 'none'; });
  css(row, 'display:block');
  css(col, 'display:flex;flex-direction:column;align-items:center;text-align:center;max-width:1100px;margin:0 auto');

  [].forEach.call(col.children, function (c) {
    var t = c.textContent;
    if (c.contains(h1) || t.indexOf(p.tagline) >= 0) return;
    if (t.indexOf('View projects') < 0) { c.style.display = 'none'; return; }
    css(c, 'justify-content:center');
    [].forEach.call(c.children, function (btn) {
      if (/writeups|terminal/i.test(btn.textContent)) btn.style.display = 'none';
      else css(btn, 'border-radius:40px');
    });
  });

  h1.textContent = p.fullName;

  var img = new Image();
  img.src = p.photo;
  img.alt = p.fullName;
  img.style.cssText = 'width:180px;height:180px;border-radius:50%;object-fit:cover;border:3px solid #8b5cf6;margin-bottom:20px';
  col.insertBefore(img, col.firstChild);

  var cards = document.createElement('div');
  cards.style.cssText = 'display:flex;flex-wrap:wrap;gap:16px;width:100%;margin-top:40px';
  data.certificates.filter(function (c) { return !c.sample; }).slice(0, 3).forEach(function (c) {
    var card = document.createElement('a');
    card.href = '#certificates';
    card.style.cssText = 'flex:1 1 240px;text-align:left;text-decoration:none;padding:20px;border-radius:18px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16)';
    var a = document.createElement('div'), b = document.createElement('div');
    a.textContent = c.category;
    a.style.cssText = 'color:#7fe3ff;font-size:13px;margin-bottom:8px';
    b.textContent = c.name;
    b.style.cssText = 'color:#f4f1ff;font-weight:700';
    card.append(a, b);
    cards.appendChild(card);
  });
  col.appendChild(cards);
});
