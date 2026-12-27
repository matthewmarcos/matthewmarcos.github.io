/* Kasaysayan: historical sites. One marker per site (data/kasaysayan.js). */
Kapuluan.overlay({
  slug: 'kasaysayan', bases: ['metro-manila'], group: 'history', icon: 'landmark',
  data: 'kasaysayan/data/kasaysayan.js',
  title: 'Kasaysayan', tab: 'History', subtitle: 'historical sites in and around Metro Manila',
  searchHint: 'Search sites (try: intramuros, rizal)',
  mode: 'points',
  points: { listHint: 'a marker', frameDist: () => 45 },
});
