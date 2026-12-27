/* Invented places for the sample overlays. Same shape as the topic data files. */
window.TOPIC = {
  title: 'SAMPLE',
  itemNoun: 'sample event',
  itemNounPlural: 'sample events',
  categories: [
    { id: 'a', label: 'Sample kind A', color: '#e8452c' },
    { id: 'b', label: 'Sample kind B', color: '#3fb7e8' },
  ],
  sections: [{ key: 'about', title: 'About', type: 'text' }],
};
window.TOPIC_DATA = window.KAPULUAN_SAMPLES.timeline.events.map((e, i) => ({
  id: e.id,
  name: e.title,
  lon: e.place[0],
  lat: e.place[1],
  category: i % 2 ? 'b' : 'a',
  rank: i + 1,
  hook: 'Invented. This did not occur.',
  about: 'Invented text to test the page. This event did not occur.',
  from: e.date,
}));
