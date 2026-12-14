(function clean(node) {
  Object.keys(node).forEach(function (key) {
    var value = node[key];
    if (Array.isArray(value)) {
      value = node[key] = value.filter(function (x) {
        return !(x && (x.sample || x.draft || x.handle === 'your-username'));
      });
    }
    if (value && typeof value === 'object') clean(value);
  });
})(window.PORTFOLIO_DATA);
