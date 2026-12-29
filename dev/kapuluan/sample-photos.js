/* Sample photos for a preview of the gallery (serve.mjs --samples). The real extra photos are in "more" in public/kapuluan/engine/data/photos.js,
   and this file does not touch them. Only Balut gets samples: 12 photos, where photo 2 does not load and photo 3 has a long caption.
   They are photos of other places that the site already has, so each caption says SAMPLE. */
/* The photo credits load after the first picture, so wait until they are here. */
const wait = setInterval(() => {
  if (window.PH_PHOTOS && window.PH_PHOTOS['Balut (food)']) {
    clearInterval(wait);
    addSamples();
  }
}, 200);
function addSamples() {
  {
    const all = window.PH_PHOTOS;
    const lots = Object.keys(all)
      .slice(0, 11)
      .map((t) => ({ ...all[t], more: undefined, alt: `SAMPLE photo: this is ${t}` }));
    lots[0].big = 'https://upload.wikimedia.org/kapuluan-sample-404.jpg';
    lots[1].alt =
      'SAMPLE photo with a long caption: a row of small fish on a tray beside the lake in Batangas, in the morning, before the market opens and the first buyers arrive';
    all['Balut (food)'].more = lots;
  }
}
