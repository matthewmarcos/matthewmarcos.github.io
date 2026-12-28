/* Fills credits.html from engine/data/credits.js and engine/data/photos.js. */
(function () {
  var K = Kapuluan, esc = K.kit.esc, $ = function (s) { return document.querySelector(s); };
  var link = function (url, text) { return url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(text) + '</a>' : esc(text); };
  $('#groups').innerHTML = K.CREDITS.map(function (g, i) {
    return '<h2 id="g' + i + '">' + esc(g.title) + '</h2><div class="list">' + g.items.map(function (c) {
      return '<section class="entry"><h3>' + link(c.url, c.name) + '</h3><p class="by">' + esc(c.by) + '</p>' +
        (c.license ? '<p>Licence: ' + link(c.licenseUrl, c.license) + '</p>' : '') + (c.changes ? '<p>' + esc(c.changes) + '</p>' : '') +
        (c.notice ? '<p class="notice">' + esc(c.notice) + '</p>' : '') + '</section>';
    }).join('') + '</div>';
  }).join('');
  $('#jump').innerHTML = K.CREDITS.map(function (g, i) { return '<a href="#g' + i + '">' + esc(g.title) + '</a>'; }).join('') + '<a href="#g-photos">Photos</a>';
  var photos = Object.keys(PH_PHOTOS).sort(function (a, b) { return a.localeCompare(b); }).flatMap(function (k) {
    return [PH_PHOTOS[k]].concat(PH_PHOTOS[k].more || []).map(function (p) { return { title: k, p: p }; });
  });
  function show() {
    var q = $('#find').value.trim().toLowerCase();
    var hit = photos.filter(function (x) { return (x.title + ' ' + x.p.by + ' ' + x.p.file + ' ' + x.p.license).toLowerCase().includes(q); });
    $('#count').textContent = hit.length + ' of ' + photos.length + ' photos';
    $('#photos').innerHTML = hit.map(function (x) {
      return '<li><b>' + esc(x.title) + '</b>: ' + link(x.p.page, x.p.file) + ', by ' + esc(x.p.by) + '. ' + link(x.p.licenseUrl, x.p.license) + '.</li>';
    }).join('');
  }
  $('#find').addEventListener('input', show);
  show();
})();
