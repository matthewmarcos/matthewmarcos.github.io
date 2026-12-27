/* Kapuluan registry: the two lists that make a map.
     Kapuluan.base({...})     a place: area, ground and camera           bases/<slug>/base.js
     Kapuluan.overlay({...})  a subject that is drawn on one or more bases   <slug>/topic.js
   Neither knows the other's details. An overlay only names the bases on which it has content.
   Data files load when a base or an overlay opens, not before. */
(function () {
'use strict';
const Kapuluan = window.Kapuluan = window.Kapuluan || {};
Kapuluan.bases = [];
Kapuluan.overlays = [];
Kapuluan.modes = {};    // how an overlay draws: engine/modes/
Kapuluan.grounds = {};  // how a base draws its land and water: engine/grounds/
Kapuluan.base = (def) => { Kapuluan.bases.push(def); };
Kapuluan.overlay = (def) => { Kapuluan.overlays.push(def); };
Kapuluan.overlaysOn = (slug) => Kapuluan.overlays.filter((o) => o.bases.includes(slug));

/* "#lasa" is an overlay on its first base. "#metro-manila/likha" names both, and "#metro-manila" takes the first overlay there. */
Kapuluan.parseHash = (hash) => {
  const parts = String(hash || '').replace(/^#/, '').split('/');
  const named = Kapuluan.bases.find((b) => b.slug === parts[0]);
  const wanted = Kapuluan.overlays.find((o) => o.slug === parts[named ? 1 : 0]);
  const base = named || Kapuluan.bases.find((b) => wanted && wanted.bases.includes(b.slug)) || Kapuluan.bases[0];
  const overlay = wanted && wanted.bases.includes(base.slug) ? wanted : Kapuluan.overlaysOn(base.slug)[0];
  return { base: base.slug, overlay: overlay.slug };
};
/* The first base keeps the short links that people already have. */
Kapuluan.hashFor = ({ base, overlay }) => (base === Kapuluan.bases[0].slug ? '#' + overlay : `#${base}/${overlay}`);

/* Plain script tags, not fetch, so that the page also works from file://. */
const files = {};
Kapuluan.loadScript = (src) => files[src] = files[src] || new Promise((done, fail) => {
  const el = document.createElement('script');
  el.setAttribute('src', src);
  el.onload = () => done();
  el.onerror = () => { delete files[src]; fail(new Error('Could not load ' + src)); };
  document.head.appendChild(el);
});
})();
