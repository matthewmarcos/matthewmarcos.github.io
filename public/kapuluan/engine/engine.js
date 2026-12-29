/* Kapuluan engine: one renderer, one camera rig and one input loop. It opens a base map with an overlay on it.
   Classic scripts (no ES modules), so the page works when index.html is double-clicked from file://.
   Three.js is a classic script too: engine/vendor/three.js sets window.THREE. See tools/kapuluan/build_three.mjs.

   What the page can use:
     Kapuluan.bases, Kapuluan.overlays      the definitions (engine/registry.js)
     Kapuluan.start()                       opens what the address names
     Kapuluan.open({ base, overlay, item, query })   changes one or more, returns a promise
     Kapuluan.state                         { base, overlay, item, query } that are open now. The address holds the same.
     Kapuluan.mode                          the open overlay: search(q), showList(), legend(), setFilter(id), setTime(iso), deselect(), back()
     Kapuluan.view                          zoomBy(factor), resetView(), resetNorth(), heading, pitch, atMin, atMax
     Kapuluan.setPadding({ top, right, bottom, left })   px that the interface covers while the panel is open
     Kapuluan.setSky({ hour, weather })     time of day and weather
     Kapuluan.warm()                        gets the first data of every map, before the person chooses one
   Events on document: kapuluan:loading, kapuluan:change, kapuluan:ready (first picture), kapuluan:sharp (all detail is in place), kapuluan:error, kapuluan:select, kapuluan:camera */
(function () {
'use strict';
const { clamp, plane, decodeTerrain, heightReader } = Kapuluan.kit;
const $ = (s) => document.querySelector(s);
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const DEG = Math.PI / 180;
const MIN_P = 25 * DEG, MAX_P = 80 * DEG;
const emit = (name, detail) => document.dispatchEvent(new CustomEvent('kapuluan:' + name, { detail }));
const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)'), calm = () => reduced && reduced.matches;

Kapuluan.state = { base: null, overlay: null, item: null, query: '' };
Kapuluan.mode = null;

/* the files that a base map needs before it can open, and those of an overlay */
const baseFiles = (base) => (base.soft ? [base.soft] : [base.terrain, base.regions, ...(base.pictures || [])]).filter((f) => f && f.file && !f.late).map((f) => f.file);
const saving = () => Boolean(navigator.connection && navigator.connection.saveData);
/* The person opened the list of maps: get what the other maps need first. */
Kapuluan.warm = () => { if (!saving()) for (const b of Kapuluan.bases) if (b.soft) Kapuluan.loadScript(b.soft.file).catch(() => {}); };
/* A browser that has time left does this next. Safari has no requestIdleCallback. */
const idle = () => new Promise((done) => (window.requestIdleCallback ? requestIdleCallback(done, { timeout: 250 }) : setTimeout(done, 50)));
/* Every topic file sets the same TOPIC and TOPIC_DATA globals. A file runs and its load event fires in one step, so read them right after it. */
const loadOverlay = async (cfg) => (cfg.data ? Kapuluan.loadScript(cfg.data).then(() => cfg.loaded = cfg.loaded || { topic: window.TOPIC, items: window.TOPIC_DATA }) : {});

/* The "regions" mode draws nothing from its data, only pages of text. So the map can open first. */
const textOnly = (cfg) => cfg.mode === 'regions';

Kapuluan.start = async function start() {
const three = Kapuluan.loadScript('engine/vendor/three.js');
// ask for what the address names now, so that it comes at the same time as the code
const first = Kapuluan.parseHash(location.hash);
for (const f of baseFiles(Kapuluan.bases.find((b) => b.slug === first.base))) Kapuluan.loadScript(f).catch(() => {}); // createWorld reports it
const firstOverlay = Kapuluan.overlays.find((o) => o.slug === first.overlay);
if (!textOnly(firstOverlay)) loadOverlay(firstOverlay).catch(() => {}); // createOverlay reports it
three.catch(() => {}); // reported below
try { await three; } catch (e) { emit('error', { message: e.message }); throw e; }
const THREE = window.THREE;

/* ---------------- renderer ---------------- */
const canvas = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const camera = new THREE.PerspectiveCamera(40, 1, 5, 14000);
const photos = window.PH_PHOTOS = {}, ui = Kapuluan.createPanel(); // the list of photos comes after the first picture of the map
const tip = $('#tip');

let showFirst;
const shown = new Promise((done) => (showFirst = done));
shown.then(() => Kapuluan.loadScript('engine/data/photos.js')).then(() => { Object.assign(photos, window.PH_PHOTOS); window.PH_PHOTOS = photos; }).catch(() => {});
let world = null, active = null, mode = null;   // the open base map, the open overlay and its mode
let time = 0, needPick = false;

/* ---------------- camera rig ---------------- */
const goal = { tx: 0, tz: 0, heading: 0, pitch: 55 * DEG, dist: 2000 }, cur = { ...goal };
let fly = null, moving = false;

function clampGoal(g) {
  const { BOUNDS, MIN_D, MAX_D } = world;
  g.tx = clamp(g.tx, BOUNDS.minX, BOUNDS.maxX);
  g.tz = clamp(g.tz, BOUNDS.minZ, BOUNDS.maxZ);
  g.dist = clamp(g.dist, MIN_D, MAX_D);
  g.pitch = clamp(g.pitch, MIN_P, MAX_P);
}
/* On a base map with camera.follow, the camera looks at the ground and not at sea level, and it stays above the mountains.
   Without it, a close view of a high mountain would put the camera inside the rock. */
let lift = 0, over = 0;   // height of the point that the camera looks at, and what the camera needs on top of that
function groundLevel() {
  if (!world.base.camera.follow) return [0, 0];
  const r = cur.dist * 0.12, y = world.surfaceY, [fx, fz] = fwd(cur.heading), back = cur.dist * Math.sin(cur.pitch);
  const mean = (2 * y(cur.tx, cur.tz) + y(cur.tx - r, cur.tz) + y(cur.tx + r, cur.tz) + y(cur.tx, cur.tz - r) + y(cur.tx, cur.tz + r)) / 6; // so that a drag over small hills stays calm
  const x = cur.tx - fx * back, z = cur.tz - fz * back, side = cur.dist * 0.22;   // below the camera and on both sides, so that it starts to climb before a mountain comes
  return [mean, Math.max(0, Math.max(y(x, z), y(x - fz * side, z + fx * side), y(x + fz * side, z - fx * side)) + 10 - cur.dist * Math.cos(cur.pitch) - mean)];
}
const fwd = (h) => [Math.sin(h), -Math.cos(h)];     // ground direction the camera faces
const rgt = (h) => [Math.cos(h), Math.sin(h)];

function applyCamera() {
  const sinP = Math.sin(cur.pitch), cosP = Math.cos(cur.pitch), [fx, fz] = fwd(cur.heading);
  camera.position.set(cur.tx - fx * cur.dist * sinP, lift + over + cur.dist * cosP, cur.tz - fz * cur.dist * sinP);
  if (world.base.camera.follow) camera.position.y = Math.max(camera.position.y, world.surfaceY(camera.position.x, camera.position.z) + 5); // the last guard: groundLevel() comes first and is smooth
  camera.lookAt(cur.tx, lift, cur.tz);
}
const unitsPerPx = (dist = cur.dist) => (2 * dist * Math.tan(camera.fov * DEG / 2)) / innerHeight;

function flyTo(to, ms = 1200) {
  const t = { ...goal, ...to }; clampGoal(t);
  if (calm()) { fly = null; moving = true; Object.assign(goal, t); Object.assign(cur, t); return; }
  fly = { from: { ...cur }, to: t, t0: performance.now(), ms };
}
function cancelFly() { if (fly) { Object.assign(goal, cur); fly = null; } }
const nearestTurn = (want = 0) => Math.round((cur.heading - want) / (2 * Math.PI)) * 2 * Math.PI; // whole turns, so that the map takes the short way
function resetView() { flyTo({ ...world.home, heading: nearestTurn() }, 900); }

/* What the interface covers while the panel is open. */
let padding = { top: 0, right: 0, bottom: 0, left: 0 };
Kapuluan.setPadding = (p) => { padding = { top: 0, right: 0, bottom: 0, left: 0, ...p }; };
/* Fly to a ground point so that it lands in the middle of the part of the screen that stays free.
   look can name a heading and a pitch in degrees, for a thing that has a best side. */
function frame(x, z, dist, look = {}) {
  const p = padding, heading = look.heading == null ? goal.heading : nearestTurn(look.heading * DEG) + look.heading * DEG, pitch = (look.pitch || 50) * DEG, d = clamp(dist, world.MIN_D, world.MAX_D), upp = unitsPerPx(d);
  const [rx, rz] = rgt(heading), [fx, fz] = fwd(heading);
  const side = (p.right - p.left) / 2 * upp, down = (p.bottom - p.top) / 2 * upp / Math.cos(pitch);
  flyTo({ tx: x + rx * side - fx * down, tz: z + rz * side - fz * down, dist: d, pitch, heading });
}
/* Distance at which a ground box of w by h fits the free part of the screen. */
function distToFit(w, h) {
  const p = padding, pitch = 50 * DEG, tanH = Math.tan(camera.fov * DEG / 2);
  const aspect = Math.max(innerWidth - p.left - p.right, 200) / Math.max(innerHeight - p.top - p.bottom, 200);
  return Math.max((h * Math.cos(pitch) + 30) * 1.75 / (2 * tanH), (w + 30) * 1.75 / (2 * tanH * aspect));
}
/* true when a label at px (x, y) is on screen and not under the open panel */
function onScreen(x, y, inset = 0) {
  const p = document.body.classList.contains('sb-open') ? padding : { right: 0 };
  return x > 0 && x < innerWidth - p.right - inset && y > 0 && y < innerHeight;
}

Kapuluan.view = {
  zoomBy(factor) { flyTo({ dist: goal.dist / factor }, 300); },
  resetView, resetNorth() { flyTo({ heading: nearestTurn() }, 500); },
  get heading() { return cur.heading; },
  get atMin() { return goal.dist <= world.MIN_D * 1.001; }, get atMax() { return goal.dist >= world.MAX_D * 0.999; },
};

/* ---------------- base maps: each one is a scene of its own, made on first use and then kept ---------------- */
const worlds = {}, redraw = new Set();
/* The browser can take the GPU away, for example from a phone in the background. Three.js uploads its textures again when it comes back.
   What only the GPU had must be made again here. */
canvas.addEventListener('webglcontextrestored', () => redraw.forEach((make) => make()));

/* Relief map, one RGBA cell per height: slope normal (x, z), height (square root) and `alpha` (one byte per cell, or nothing).
   Shading per pixel from this map is finer than the mesh. The GPU draws it, because 4 million cells take a phone a quarter of a second. */
function reliefMap(T, elev, rise, alpha) {
  const target = new THREE.WebGLRenderTarget(T.w, T.h, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 });
  const cells = (data, format, type) => { const t = new THREE.DataTexture(data, T.w, T.h, format, type); t.needsUpdate = true; return t; };
  const uniforms = { uHeights: { value: cells(elev, THREE.RedIntegerFormat, THREE.UnsignedShortType) }, uAlpha: { value: alpha ? cells(alpha, THREE.RedFormat) : null } };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms, depthTest: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform highp usampler2D uHeights; uniform sampler2D uAlpha;
      float height(ivec2 p){ return float(texelFetch(uHeights, clamp(p, ivec2(0), ivec2(${T.w - 1}, ${T.h - 1})), 0).r); }
      void main(){
        ivec2 p = ivec2(gl_FragCoord.xy), x = ivec2(1, 0), z = ivec2(0, 1);
        vec2 g = vec2(height(p + x) - height(p - x), height(p + z) - height(p - z)) * ${(rise / 1000 / (2 * T.cell)).toExponential()};
        gl_FragColor = floor(vec4(127.5 - g * 127.0 / sqrt(dot(g, g) + 1.0), sqrt(height(p) / ${T.maxLand.toFixed(1)}) * 255.0, ${alpha ? 'texelFetch(uAlpha, p, 0).r * 255.0 + 0.5' : '255.0'})) / 255.0;
      }`,
  }));
  quad.frustumCulled = false;
  const make = () => { renderer.setRenderTarget(target); renderer.render(quad, camera); renderer.setRenderTarget(null); uniforms.uHeights.value.dispose(); if (alpha) uniforms.uAlpha.value.dispose(); }; // 8 MB that nothing else reads
  make(); redraw.add(make);
  target.texture.release = () => { redraw.delete(make); target.dispose(); };
  return target.texture;
}

async function createWorld(base) {
  const { lonX, latZ } = plane(base), u = base.unitsPerKm, m = base.margin * u, a = base.area;
  const west = lonX(a.west), east = lonX(a.east), north = latZ(a.north), south = latZ(a.south);
  const BOUNDS = { minX: west - m, maxX: east + m, minZ: north - m, maxZ: south + m };
  const MAP_CENTER = new THREE.Vector2((west + east) / 2, (north + south) / 2);
  const scene = new THREE.Scene();
  const sky = Kapuluan.createSky({ THREE, scene, renderer, base, bounds: BOUNDS, center: MAP_CENTER });
  redraw.add(sky.redraw);
  const W = {
    THREE, scene, camera, renderer, canvas, base, sky, redraw, rise: base.exaggeration * u, BOUNDS, MAP_CENTER, lonX, latZ, unitsPerKm: u,
    closeUp: (base.camera.closeUp || 1) * u,   // an item's own viewing distance (km) to world units on this map
    MIN_D: base.camera.min * u, MAX_D: base.camera.max * u,
    home: { tx: MAP_CENTER.x, tz: MAP_CENTER.y, heading: 0, pitch: 55 * DEG, dist: (innerWidth < 760 && base.camera.startPhone || base.camera.start) * u, ...base.camera.home, ...(innerWidth < 760 && base.camera.homePhone) },
    contains: (lon, lat) => lon >= a.west && lon <= a.east && lat >= a.south && lat <= a.north,
    overlays: {},
  };
  /* The heights come last, so a ground does all other work before it waits for them: const { T, terrain, surfaceY, relief } = await W.heights */
  const early = base.soft || base.terrain;
  W.heights = Kapuluan.loadScript(early.file).then(() => {
    let heightAt;
    W.take = (T) => { W.T = T; W.terrain = decodeTerrain(T); heightAt = heightReader(T, W.terrain.elev); };
    W.take(base.soft ? window[early.name].terrain : window[early.name]);
    return Object.assign(W, { surfaceY: (x, z) => 1.0 + W.rise * heightAt(x, z) / 1000, relief: (alpha) => reliefMap(W.T, W.terrain.elev, W.rise, alpha) });
  });
  W.heights.catch(() => {}); // the ground reports it
  W.ground = await Kapuluan.grounds[base.ground](W);
  if (base.soft) sharpen(W).catch(() => {});
  return W;
}
/* The map opened with soft data. Get the sharp data once the first picture shows. surfaceY() then reads the sharp heights, and the ground makes its land again. */
async function sharpen(W) {
  const { base } = W, sharp = [base.terrain, base.regions].filter(Boolean);
  await shown;
  for (let wait = 2000; ; wait *= 2) { // a phone can lose its connection. The map is complete without this, so just try again later
    try { await Promise.all(sharp.map((f) => Kapuluan.loadScript(f.file))); break; } catch (e) { await new Promise((done) => setTimeout(done, Math.min(wait, 60000))); }
  }
  await idle();
  W.take(window[base.terrain.name]);
  await W.ground.sharpen(idle);
  for (const o of Object.values(W.overlays)) if (o.mode.settle) o.mode.settle(); // lines and marks lie on the ground
  for (const f of [base.soft, ...sharp]) delete window[f.name]; // the text is not needed again
  emit('sharp', { base: base.slug });
  if (saving()) return;
  for (const o of Kapuluan.overlaysOn(base.slug)) { await idle(); await loadOverlay(o).catch(() => {}); } // a change of topic is then immediate
  if (W.ground.rest) W.ground.rest();
}

/* ---------------- overlays: each one draws into its own group and label layer, so switching is show and hide ---------------- */
async function createOverlay(W, cfg) {
  const { topic, items } = textOnly(cfg) ? {} : await loadOverlay(cfg);
  const own = { scene: new THREE.Group(), labelsEl: document.createElement('div') };
  W.scene.add(own.scene); $('#labels').append(own.labelsEl);
  // The same overlay on a smaller base map shows only what lies on that map.
  const local = { ...cfg, topic, items: items && items.filter((d) => W.contains(d.lon, d.lat)) };
  const K = {
    ...W, ...W.ground, ...own, ui, cur, goal, flyTo, frame, distToFit, onScreen, unitsPerPx, damp, DEG,
    loadText: () => shown.then(() => loadOverlay(cfg)), get time() { return time; },
    showTip(html) { canvas.style.cursor = html ? 'pointer' : 'default'; tip.innerHTML = html; tip.style.opacity = html ? 1 : 0; },
    selected(item) { emit('select', item ? { id: item.id, name: item.name } : null); setItem(item ? item.id : null); },
    setQuery(query) { Kapuluan.state = { ...Kapuluan.state, query }; if (!arriving) showHash(); },   // what the list shows
  };
  return { cfg, ...own, mode: Kapuluan.modes[cfg.mode](K, local) };
}
function showLayer(o, on) { o.scene.visible = on; o.labelsEl.hidden = !on; }

/* Keep the address equal to what is open, also after a link that failed, so that the same link works again. */
function showHash() {
  const { item, query } = Kapuluan.state, hash = Kapuluan.hashFor(Kapuluan.state);
  if ((location.hash || item || query || Kapuluan.state.overlay !== Kapuluan.parseHash('').overlay) && location.hash !== hash) history.replaceState(history.state, '', hash);
}
/* A mode with `links` puts its open item in the address. An item that opens from the list or the map is a new step, so the Back
   button of the browser goes to what was there before: the list, or only the map. From one item to the next is not a new step. */
let arriving = false, leaving = false, switching = false;   // while the address changes the page, the page does not change the address
const UNKNOWN = { hash: null, shut: false };
let before = UNKNOWN;   // the address when the open item opened, and if the panel was shut. The history entry of the item keeps it.
function setItem(id) {
  const had = Kapuluan.state.item;
  if (arriving || !mode || !mode.links || had === id) return;
  Kapuluan.state = { ...Kapuluan.state, item: id };
  if (leaving) return;   // popstate writes the address
  if (id && !had && !switching) { before = { hash: location.hash, shut: ui.wasShut }; history.pushState({ item: true, before }, '', Kapuluan.hashFor(Kapuluan.state)); }
  else if (!id && history.state && history.state.item) { leaving = true; history.back(); }
  else showHash();
}
addEventListener('popstate', () => {
  if (!leaving) return;
  leaving = false;
  if (Kapuluan.state.item) history.pushState({ item: true, before }, '', Kapuluan.hashFor(Kapuluan.state)); else showHash();
});
/* open the rest of what the address names: what the list shows, and one item */
function arrive({ item = null, query = '' }) {
  if (!mode.links) return;
  arriving = true;
  if (item) before = (history.state && history.state.before) || UNKNOWN;
  try {
    if (mode.setQuery && query !== Kapuluan.state.query) mode.setQuery(query);
    if (item !== Kapuluan.state.item) { if (item) mode.select(item); else if (before.shut) mode.deselect(); else { emit('back'); mode.showList(); } }
    Kapuluan.state = { ...Kapuluan.state, item: mode.openItem() };
  } finally { arriving = false; }
}
let opening = Promise.resolve();
Kapuluan.open = (want) => (opening = opening.catch(() => {}).then(() => openNow(want)));
async function openNow({ base = Kapuluan.state.base, overlay = Kapuluan.state.overlay, item, query }) {
  const baseDef = Kapuluan.bases.find((b) => b.slug === base) || Kapuluan.bases[0], here = Kapuluan.overlaysOn(baseDef.slug);
  const cfg = here.find((o) => o.slug === overlay) || here[0];
  if (world && world.base === baseDef && active && active.cfg === cfg) { arrive({ item, query }); return showHash(); }
  emit('loading', { base: baseDef.slug, overlay: cfg.slug, item, query });
  let W, next;
  switching = true;
  try {
    W = worlds[baseDef.slug] = worlds[baseDef.slug] || await createWorld(baseDef);
    next = W.overlays[cfg.slug] = W.overlays[cfg.slug] || await createOverlay(W, cfg);
  } catch (e) { emit('error', { message: e.message }); if (active) showHash(); throw e; } finally { switching = false; }
  if (active) {
    arriving = true; mode.hover(null); mode.deselect(); arriving = false;
    showLayer(active, false);
    document.body.classList.remove('m-' + active.cfg.mode);
  }
  if (world !== W) { if (world && world.ground.leave) world.ground.leave(); world = W; fly = null; moving = true; Object.assign(goal, W.home); Object.assign(cur, W.home); [lift, over] = groundLevel(); applyCamera(); }
  active = next; mode = Kapuluan.mode = active.mode;
  showLayer(active, true);
  document.body.classList.add('m-' + cfg.mode);
  if (W.ground.reset) W.ground.reset(cfg);
  if (mode.resize) mode.resize(innerWidth, innerHeight);
  mode.measureLabels();
  needPick = true;
  Kapuluan.state = { base: baseDef.slug, overlay: cfg.slug, item: null, query: mode.query ? mode.query() : '' };
  /* small hook for testing and debugging: window.kapuluan */
  window.kapuluan = Object.assign({ slug: cfg.slug, renderer, cur, goal, regions: W.ground.regions, resetView, camera, world: W }, mode.api);
  emit('change', { ...Kapuluan.state, item: item || null });
  arrive({ item, query });
  showHash();
}
Kapuluan.setSky = (want) => world.sky.set(want);
$('#sb-close').onclick = () => mode.deselect();
$('#sb-back').onclick = () => mode.back();
addEventListener('hashchange', () => {
  if (!active || location.hash === Kapuluan.hashFor(Kapuluan.state)) return;
  const want = Kapuluan.parseHash(location.hash);
  if (Kapuluan.state.item && location.hash === before.hash) want.query = Kapuluan.state.query;   // Back keeps a filter that changed while the item was open
  Kapuluan.open(want).catch(() => {});
}); // the error event tells the page

await Kapuluan.open(Kapuluan.parseHash(location.hash));

/* ---------------- input ---------------- */
const keys = new Set();
const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'SELECT' || a.tagName === 'TEXTAREA' || a.isContentEditable); };
const MOVES = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyR', 'KeyF', 'KeyZ', 'KeyX', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]')) return;
  if (e.key === 'Escape') { mode.deselect(); return; }
  if (typing() || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Space') { if (document.activeElement.matches('button:focus-visible')) return; e.preventDefault(); resetView(); return; }
  if (MOVES.includes(e.code)) { e.preventDefault(); keys.add(e.code); cancelFly(); }
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

canvas.addEventListener('wheel', (e) => {
  e.preventDefault(); cancelFly();
  const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
  goal.dist *= Math.exp(clamp(dy, -300, 300) * 0.0013);
  clampGoal(goal);
}, { passive: false });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

const touches = new Map();              // active pointers, for the two-finger gesture
let pinch = null;
const pinchNow = () => { const [a, b] = [...touches.values()]; return { d: Math.hypot(b.x - a.x, b.y - a.y) || 1, a: Math.atan2(b.y - a.y, b.x - a.x) }; };
const liftPointer = (e) => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; };
let drag = null, ptr = { x: 0, y: 0, in: false };
canvas.addEventListener('pointerdown', (e) => {
  canvas.focus({ preventScroll: true });
  canvas.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, btn: e.button, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, moved: false };
  cancelFly();
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (touches.size === 2) { drag = null; pinch = pinchNow(); }
  else if (touches.size > 2) drag = null;
});
canvas.addEventListener('pointermove', (e) => {
  if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch) {
    const p = pinchNow();
    goal.dist *= pinch.d / p.d;
    goal.heading -= Math.atan2(Math.sin(p.a - pinch.a), Math.cos(p.a - pinch.a));
    pinch = p; clampGoal(goal);
    return;
  }
  ptr.x = e.clientX; ptr.y = e.clientY; ptr.in = true; needPick = true;
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.x = e.clientX; drag.y = e.clientY;
  if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 4) drag.moved = true;
  if (!drag.moved) return;
  if (drag.btn === 0) {
    const k = unitsPerPx(), [rx, rz] = rgt(goal.heading), [fx, fz] = fwd(goal.heading);
    const fk = k / Math.cos(cur.pitch);
    goal.tx += -rx * dx * k + fx * dy * fk; goal.tz += -rz * dx * k + fz * dy * fk;
    // dy<0 (drag up) moves the camera back, so the map follows the cursor
    clampGoal(goal);
  } else {
    goal.heading += dx * 0.005; goal.pitch = clamp(goal.pitch - dy * 0.004, MIN_P, MAX_P);
  }
});
canvas.addEventListener('pointerleave', () => { ptr.in = false; mode.hover(null); tip.style.opacity = 0; });
canvas.addEventListener('pointerup', (e) => {
  liftPointer(e);
  if (!drag) return;
  const d = drag; drag = null;
  if (d.btn === 0 && !d.moved) mode.click(e.clientX, e.clientY);
});
canvas.addEventListener('pointercancel', (e) => { liftPointer(e); drag = null; });

/* ---------------- loop ---------------- */
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (mode.resize) mode.resize(w, h);
  mode.measureLabels();
}
addEventListener('resize', resize);
resize();
applyCamera();

let last = performance.now(), firstFrame = true;

function update(dt) {
  if (keys.size) {
    const [fx, fz] = fwd(goal.heading), [rx, rz] = rgt(goal.heading);
    const sp = goal.dist * 0.75 * dt;
    let mx = 0, mz = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) { mx += fx; mz += fz; }
    if (keys.has('KeyS') || keys.has('ArrowDown')) { mx -= fx; mz -= fz; }
    if (keys.has('KeyD') || keys.has('ArrowRight')) { mx += rx; mz += rz; }
    if (keys.has('KeyA') || keys.has('ArrowLeft')) { mx -= rx; mz -= rz; }
    goal.tx += mx * sp; goal.tz += mz * sp;
    if (keys.has('KeyQ')) goal.heading -= 1.4 * dt;
    if (keys.has('KeyE')) goal.heading += 1.4 * dt;
    if (keys.has('KeyR')) goal.dist *= Math.exp(-1.3 * dt);
    if (keys.has('KeyF')) goal.dist *= Math.exp(1.3 * dt);
    if (keys.has('KeyZ')) goal.pitch -= 0.9 * dt;   // toward top-down
    if (keys.has('KeyX')) goal.pitch += 0.9 * dt;   // toward the horizon
    clampGoal(goal);
  }
  if (fly) {
    const t = clamp((performance.now() - fly.t0) / fly.ms, 0, 1), e = ease(t);
    for (const k of ['tx', 'tz', 'heading', 'pitch']) cur[k] = fly.from[k] + (fly.to[k] - fly.from[k]) * e;
    cur.dist = Math.exp(Math.log(fly.from.dist) + (Math.log(fly.to.dist) - Math.log(fly.from.dist)) * e); // zoom is multiplicative
    if (t >= 1) { Object.assign(goal, fly.to); Object.assign(cur, fly.to); fly = null; }
  } else {
    const a = damp(9, dt);
    cur.tx += (goal.tx - cur.tx) * a; cur.tz += (goal.tz - cur.tz) * a;
    cur.heading += (goal.heading - cur.heading) * a; cur.pitch += (goal.pitch - cur.pitch) * a;
    cur.dist = Math.exp(Math.log(cur.dist) + (Math.log(goal.dist) - Math.log(cur.dist)) * damp(8, dt));
  }
  const [level, extra] = groundLevel(), go = (from, to, k) => (calm() ? to : from + (to - from) * damp(k, dt));
  lift = go(lift, level, 4); over = go(over, extra, extra > over ? 7 : 3);
  applyCamera();
  const still = !fly && Math.abs(level - lift) + Math.abs(extra - over) < cur.dist * 1e-3 && Math.hypot(goal.tx - cur.tx, goal.tz - cur.tz) < cur.dist * 1e-3 && Math.abs(goal.heading - cur.heading) < 1e-3
    && Math.abs(goal.pitch - cur.pitch) < 1e-3 && Math.abs(goal.dist / cur.dist - 1) < 1e-3;
  if (still && moving) emit('camera');
  moving = !still;
}

/* While nobody touches the map, only the clouds and the sea move, and slowly: fewer pictures look the same and save the battery.
   The browser itself stops the loop while the tab is hidden. */
const AWAKE = 1500, IDLE_FPS = 20, RAIN_FPS = 30;
let touched = performance.now();
for (const name of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'input', 'resize']) addEventListener(name, () => { touched = performance.now(); }, { capture: true, passive: true });
const busy = (now) => moving || fly || keys.size || drag || pinch || now - touched < AWAKE;

/* A phone that cannot draw 25 pictures a second while the map moves gets fewer pixels, one step at a time. */
let slow = 0, counted = 0;
function easeOff(ms) {
  counted++; if (ms > 40) slow++;
  if (counted < 40) return;
  const ratio = renderer.getPixelRatio();
  if (slow > 30 && ratio > 1.25) { renderer.setPixelRatio(ratio > 1.5 ? 1.5 : 1.25); resize(); }
  slow = counted = 0;
}

function draw(now) {
  requestAnimationFrame(draw);
  const active = busy(now), gap = now - last;
  if (!active && !firstFrame && gap < 1000 / (world.sky.state.weather === 'rain' ? RAIN_FPS : IDLE_FPS) - 4) return;
  if (moving && gap < 500) easeOff(gap);
  const dt = Math.min((now - last) / 1000, 0.1); last = now; time += dt;
  update(dt);
  const dragging = drag && drag.moved;
  if (ptr.in && !dragging && (mode.continuousPick || needPick)) { needPick = false; mode.hover(mode.pick(ptr.x, ptr.y)); }
  if (dragging) { mode.hover(null); tip.style.opacity = 0; canvas.style.cursor = 'grabbing'; }
  if (ptr.in) tip.style.left = ptr.x + 'px', tip.style.top = ptr.y + 'px';
  mode.update(dt);
  world.sky.update(time, cur.dist, camera);
  if (world.ground.update) world.ground.update(cur);
  renderer.render(world.scene, camera);
  mode.updateLabels();
  if (firstFrame) { firstFrame = false; mode.measureLabels(); emit('ready'); setTimeout(showFirst); }
}
requestAnimationFrame((t) => { last = t; draw(t); });
};
})();
