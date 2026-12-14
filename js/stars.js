(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sky = document.createElement('div');
  sky.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:9999';
  document.body.appendChild(sky);
  function add(css) {
    var e = document.createElement('span');
    e.style.cssText = 'position:absolute;' + css;
    sky.appendChild(e);
    return e;
  }
  for (var i = 0; i < 120; i++) {
    var s = Math.random() * 2 + 1;
    add('left:' + Math.random() * 100 + '%;top:' + Math.random() * 100 + '%;width:' + s + 'px;height:' + s + 'px;border-radius:50%;background:#fff;box-shadow:0 0 6px #bcd6ff')
      .animate([{opacity: .15}, {opacity: .9}, {opacity: .15}],
        {duration: 2000 + Math.random() * 4000, delay: -Math.random() * 4000, iterations: Infinity});
  }
  [[10, 12, 1000], [55, 6, 4500]].forEach(function (p) {
    add('left:' + p[0] + '%;top:' + p[1] + '%;width:110px;height:2px;opacity:0;background:linear-gradient(90deg,transparent,#fff)')
      .animate([
        {opacity: 0, transform: 'translate(0,0) rotate(25deg)'},
        {opacity: 1, offset: .03},
        {opacity: 0, transform: 'translate(420px,196px) rotate(25deg)', offset: .14},
        {opacity: 0, transform: 'translate(420px,196px) rotate(25deg)'}
      ], {duration: 7000, delay: p[2], iterations: Infinity});
  });
})();
