/* Bundok: mountains and volcanoes. Markers plus range outlines (data/bundok.js). Heights shown in metres. */
{
const esc = Kapuluan.esc;
Kapuluan.overlay({
  slug: 'bundok', bases: ['philippines', 'metro-manila'], group: 'nature', icon: 'mountain',
  data: 'bundok/data/bundok.js',
  title: 'Bundok', tab: 'Mountains', subtitle: 'mountains and volcanoes of the Philippines',
  searchHint: 'Search peaks (try: mayon, taal)',
  mode: 'points',
  points: {
    listHint: 'a marker',
    stat: (it) => (it.elev ? it.elev.toLocaleString('en-US') + ' m' : ''),
    tip: (it) => esc(it.name) + (it.elev ? ' &middot; ' + it.elev.toLocaleString('en-US') + ' m' : ''),
    searchSub: (it) => esc(it.cat.short || it.cat.label) + (it.elev ? ' &middot; ' + it.elev.toLocaleString('en-US') + ' m' : '') + (it.regionName ? ' &middot; ' + esc(it.regionName) : ''),
    frameDist: (it) => (it.category === 'landform' ? 220 : 110),
  },
});
}
