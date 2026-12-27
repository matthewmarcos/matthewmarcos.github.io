/* Invented overlays for a preview (serve.mjs --samples): one with a timeline, and enough others to make the picker long. */
/* global Kapuluan */
{
  const bases = Kapuluan.bases.map((b) => b.slug);
  const sample = {
    bases,
    data: 'samples/sample-data.js',
    mode: 'points',
    subtitle: 'invented data for a test',
    searchHint: 'Search samples (try: event)',
  };
  Kapuluan.overlay({
    ...sample,
    slug: 'sample-timeline',
    group: 'history',
    icon: 'flag',
    title: 'SAMPLE timeline',
    tab: 'SAMPLE timeline',
    timeline: window.KAPULUAN_SAMPLES.timeline,
  });
  for (const [name, group, icon] of [
    ['beaches', 'nature', 'beach'],
    ['trails', 'nature', 'trail'],
    ['species', 'nature', 'leaf'],
    ['historical sites', 'history', 'landmark'],
    ['no group', 'other', 'none'],
  ])
    Kapuluan.overlay({
      ...sample,
      slug: 'sample-' + name.replaceAll(' ', '-'),
      group,
      icon,
      title: 'SAMPLE ' + name,
      tab: 'SAMPLE ' + name,
    });
}
