/* Akyat: the 100 best hikes, ranked. The list (data/akyat.js) loads with the overlay. The text of a hike (data/hikes/<id>.js) and the
   guide (data/guide.js) load when a person opens them. tools/kapuluan/build_hikes.mjs makes all of these files. */
Kapuluan.overlay({
  slug: 'akyat', bases: ['philippines'], group: 'nature', icon: 'hike',
  data: 'akyat/data/akyat.js', folder: 'akyat/data/',
  title: 'Akyat', tab: 'Hikes', subtitle: 'the top 100 hikes of the Philippines, ranked',
  searchHint: 'Search hikes (try: pulag, benguet)',
  mode: 'hikes', listFirst: true,
});
