/* Extra photos for a preview of the gallery (serve.mjs --samples). They are photos of other places that the site already has,
   so each caption says SAMPLE. The real extra photos go in "more" in public/kapuluan/engine/data/photos.js. */
document.addEventListener(
  'kapuluan:ready',
  () => {
    const all = window.PH_PHOTOS;
    const take = (titles) =>
      titles.map((t) => ({ ...all[t], more: undefined, alt: `SAMPLE photo: this is ${t}` }));
    const lots = Object.keys(all).slice(0, 11);
    all.Uraro.more = take(['Puto Calasiao', 'Piaya (food)', 'Binagol']); // 4 photos
    all.Bulalo.more = take(['Sisig']); // 2 photos
    delete all.Sisig.more; // 1 photo
    all['Balut (food)'].more = take(lots); // 12 photos
    // a photo that does not load, and a long caption
    all['Bicol express'].more = [
      { ...take(['Laing (food)'])[0], big: 'https://upload.wikimedia.org/kapuluan-sample-404.jpg' },
      {
        ...take(['Tawilis'])[0],
        alt: 'SAMPLE photo with a long caption: a row of small fish on a tray beside the lake in Batangas, in the morning, before the market opens and the first buyers arrive',
      },
    ];
  },
  { once: true },
);
