/* Lasa: a food map. Regions are the items, dishes live inside each region (data/food.js). */
Kapuluan.overlay({
  slug: 'lasa', bases: ['philippines'], group: 'people', icon: 'bowl',
  data: 'lasa/data/food.js',
  title: 'Lasa', tab: 'Food', subtitle: 'a 3D food map of the Philippines',
  searchHint: 'Search dishes (try: lechon, batchoy)',
  mode: 'regions',
  regions: {
    data: 'PH_FOOD',
    itemsKey: 'dishes',
    listTitle: 'Dishes',
    tags: { 'Known nationwide': 'nationwide', 'Regional staple': 'staple', 'Local secret': 'secret' },
    defaultTag: 'staple',
    noSources: 'No sources yet for this region.',
    placeholderNote: 'Placeholder dish. Verified content comes in the next phase.',
    searchNone: 'No dish found.',
    sections: [
      { key: 'what', title: 'What it is', type: 'text' },
      { key: 'ingredients', title: 'Key ingredients', type: 'chips' },
      { key: 'steps', title: 'How it is cooked', type: 'steps' },
      { key: 'whereToTry', title: 'Where to try it', type: 'list' },
      { key: 'whenEaten', title: 'When people eat it', type: 'text' },
    ],
  },
});
