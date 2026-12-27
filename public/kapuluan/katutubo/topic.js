/* Katutubo: indigenous peoples. One pin per people at its heartland (data/katutubo.js). */
Kapuluan.overlay({
  slug: 'katutubo', bases: ['philippines'], group: 'people', icon: 'people',
  data: 'katutubo/data/katutubo.js',
  title: 'Katutubo', tab: 'Peoples', subtitle: 'indigenous peoples of the Philippines',
  searchHint: 'Search peoples (try: Ifugao, Manobo)',
  mode: 'pins',
  pins: {
    listTitle: 'Indigenous peoples',
    note: "Each pin marks the heartland of a people, not a border. Many peoples live across several provinces, and ancestral domains are decided case by case. Names follow each community's own usage where sources show it.",
    browse: 'Browse all peoples',
    clusterWord: 'peoples',
    searchNone: 'No people found.',
  },
});
