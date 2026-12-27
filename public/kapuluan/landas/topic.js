/* Landas: hiking trails. A real line on the ground for each trail, with its stops and its height profile (data/landas.js). */
Kapuluan.overlay({
  slug: 'landas', bases: ['rizal'], group: 'nature', icon: 'trail',
  data: 'landas/data/landas.js',
  title: 'Landas', tab: 'Trails', subtitle: 'hiking trails of Rizal and the southern Sierra Madre',
  searchHint: 'Search trails (try: irid, tinipak)',
  mode: 'trails',
});
