/* Pulo: the islands. Markers for beaches, surf breaks, lagoons, sights, ports and history on three island maps (data/pulo.js). */
Kapuluan.overlay({
  slug: 'pulo', bases: ['siargao', 'boracay', 'corregidor'], group: 'nature', icon: 'beach',
  data: 'pulo/data/pulo.js',
  title: 'Pulo', tab: 'Places', subtitle: 'beaches, surf, lagoons and history of three islands',
  searchHint: 'Search places (try: cloud 9, white beach)',
  mode: 'points',
  points: {
    listHint: 'a marker',
    stat: (it) => it.stat || '',
    frameDist: (it) => it.frame || 4,
  },
});
