/* Invented data to test the Kapuluan interface. None of these events occurred.
   This folder is outside public/, so the build never puts it on the site. */
window.KAPULUAN_SAMPLES = {
  timeline: {
    title: 'SAMPLE, not real events',
    start: '1944-10-01',
    end: '1945-09-30',
    step: 'day',
    events: [
      { id: 's1', date: '1944-10-20', title: 'SAMPLE event 1', place: [125.0, 11.2] },
      { id: 's2', date: '1944-12-15', title: 'SAMPLE event 2', place: [121.1, 12.4] },
      { id: 's3', date: '1945-01-09', title: 'SAMPLE event 3', place: [120.3, 16.1] },
      { id: 's4', date: '1945-01-12', title: 'SAMPLE event 4', place: [120.6, 15.5] },
      {
        id: 's5',
        date: '1945-01-12',
        title: 'SAMPLE event 5, on the same day',
        place: [120.7, 15.2],
      },
      {
        id: 's6',
        date: '1945-02-03',
        title: 'SAMPLE event 6 with a long name that a phone must cut',
        place: [121.0, 14.6],
      },
      { id: 's7', date: '1945-03-18', title: 'SAMPLE event 7', place: [122.5, 10.7] },
      { id: 's8', date: '1945-08-15', title: 'SAMPLE event 8', place: [121.0, 16.5] },
    ],
  },
};
