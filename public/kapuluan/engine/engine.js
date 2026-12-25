/* Kapuluan engine core.
   Classic script (no ES module), so the page works when index.html is double-clicked from file://.
   Three.js is pulled in with a dynamic import() from jsDelivr, which browsers allow from file://.
   Each topic.js calls Kapuluan.topic(config); the config names a mode (regions, points or pins) from engine/modes/.
   The page then calls Kapuluan.start() once. The URL hash (#lasa, #bundok, ...) picks which topic overlays the terrain. */
(function () {
'use strict';
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js';
const Kapuluan = window.Kapuluan = window.Kapuluan || {};
Kapuluan.modes = Kapuluan.modes || {};
/* HTML-escape helper that topic hooks can use */
Kapuluan.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* Every data file sets the same TOPIC and TOPIC_DATA globals, so keep this topic's copy before the next file loads. */
const topics = [];
Kapuluan.topic = (cfg) => { topics.push({ ...cfg, topic: window.TOPIC, items: window.TOPIC_DATA }); };

Kapuluan.start = async function start() {
const THREE = await import(THREE_URL);
const REGIONS = window.PH_REGIONS, PROJ = window.PH_PROJ;
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const DEG = Math.PI / 180;

/* ---------------- terrain data ---------------- */
const T = window.PH_TERRAIN;
const EXAG = 6;                         // vertical exaggeration: 1 km of height = 6 world units
const terrain = await (async () => {
  const bin = Uint8Array.from(atob(T.data), (c) => c.charCodeAt(0));
  const raw = new Uint8Array(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const { w, h } = T, n = w * h;
  const elev = new Float32Array(n); // metres, delta-coded in the file
  for (let i = 0, v = 0; i < n; i++) { v = (v + (raw[i] << 8) + raw[n + i]) & 65535; elev[i] = v; }
  const sea = new THREE.DataTexture(raw.slice(2 * n), w / 2, h / 2, THREE.RedFormat);
  sea.minFilter = sea.magFilter = THREE.LinearFilter; sea.needsUpdate = true;
  // relief map: slope normal (x, z) and height for every cell, so shading and colour are per pixel, finer than the mesh
  const rgba = new Uint8Array(n * 4), k = EXAG / 1000 / (2 * T.cell);
  for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) {
    const i = z * w + x;
    const gx = (elev[x < w - 1 ? i + 1 : i] - elev[x ? i - 1 : i]) * k, gz = (elev[z < h - 1 ? i + w : i] - elev[z ? i - w : i]) * k;
    const l = 1 / Math.hypot(gx, 1, gz);
    rgba[4 * i] = 127.5 - gx * l * 127; rgba[4 * i + 1] = 127.5 - gz * l * 127;
    rgba[4 * i + 2] = Math.sqrt(elev[i] / T.maxLand) * 255; rgba[4 * i + 3] = 255;
  }
  const relief = new THREE.DataTexture(rgba, w, h, THREE.RGBAFormat);
  relief.magFilter = THREE.LinearFilter; relief.minFilter = THREE.LinearMipmapLinearFilter; relief.generateMipmaps = true;
  relief.anisotropy = 8; relief.needsUpdate = true;
  return { elev, sea, relief };
})();
/* bilinear elevation in metres at world (x, z) */
function elevAt(x, z) {
  const fx = (x - T.x0) / T.cell - 0.5, fz = (z - T.z0) / T.cell - 0.5;
  const ix = clamp(Math.floor(fx), 0, T.w - 2), iz = clamp(Math.floor(fz), 0, T.h - 2);
  const tx = clamp(fx - ix, 0, 1), tz = clamp(fz - iz, 0, 1), e = terrain.elev, w = T.w;
  const a = e[iz * w + ix], b = e[iz * w + ix + 1], c = e[(iz + 1) * w + ix], d = e[(iz + 1) * w + ix + 1];
  return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
}
const surfaceY = (x, z) => 1.0 + EXAG * elevAt(x, z) / 1000;

/* ---------------- renderer, scene ---------------- */
const canvas = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const HAZE = new THREE.Color('#a9cfd8');
const scene = new THREE.Scene();
scene.background = HAZE.clone();
scene.fog = new THREE.Fog(HAZE, 1000, 5000);
const pmrem = new THREE.PMREMGenerator(renderer);

/* sky: a gradient dome, also baked into the environment map for reflections */
const SKY_GLSL = `
  vec3 skyColor(vec3 d) {
    float h = clamp(d.y, -1.0, 1.0);
    vec3 horizon = vec3(0.66, 0.81, 0.85), zenith = vec3(0.16, 0.41, 0.78), ground = vec3(0.08, 0.24, 0.32);
    vec3 c = mix(horizon, zenith, pow(clamp(h, 0.0, 1.0), 0.45));
    c = mix(c, ground, smoothstep(0.0, -0.35, h));
    return c;
  }`;
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'varying vec3 vD;' + SKY_GLSL + 'void main(){ gl_FragColor = vec4(skyColor(normalize(vD)), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(9000, 24, 12), skyMat);
skyDome.renderOrder = -10; skyDome.frustumCulled = false;
scene.add(skyDome);
const skyEnv = pmrem.fromScene((() => { const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12), skyMat)); return s; })(), 0.02).texture;
scene.environment = skyEnv;
scene.environmentIntensity = 0.45;

const camera = new THREE.PerspectiveCamera(40, 1, 5, 14000);

/* map bounds in world km */
const kmX = (lon) => (lon - 122) * PROJ.kmLon;
const kmZ = (lat) => -(lat - 12.5) * PROJ.kmLat;
const BOUNDS = { minX: kmX(116.9) - 40, maxX: kmX(126.7) + 40, minZ: kmZ(21.2) - 40, maxZ: kmZ(4.5) + 40 };
const MAP_CENTER = new THREE.Vector2((kmX(116.9) + kmX(126.7)) / 2, (kmZ(21.2) + kmZ(4.5)) / 2);

/* lights */
scene.add(new THREE.HemisphereLight(0xdcecff, 0x4b4a32, 0.85));
const SUN_DIR = new THREE.Vector3(-1000, 900, 420).normalize();
const sun = new THREE.DirectionalLight(0xfff0d6, 3.4);
sun.position.copy(SUN_DIR).multiplyScalar(1800).add(new THREE.Vector3(MAP_CENTER.x, 0, MAP_CENTER.y));
sun.target.position.set(MAP_CENTER.x, 0, MAP_CENTER.y);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
{
  const c = sun.shadow.camera; // fitted to the map
  const half = Math.hypot(BOUNDS.maxX - BOUNDS.minX, BOUNDS.maxZ - BOUNDS.minZ) / 2 * 0.98;
  c.left = -half; c.right = half; c.top = half; c.bottom = -half; c.near = 200; c.far = 4000;
  sun.shadow.bias = -0.001; sun.shadow.normalBias = 2.2; sun.shadow.radius = 2;
}
scene.add(sun, sun.target);

/* ---------------- shared GLSL: noise, clouds, cloud shadows ---------------- */
const U = { uTime: { value: 0 }, uCloud: { value: 1 }, uBathy: { value: terrain.sea }, uRelief: { value: terrain.relief },
  uGrid: { value: new THREE.Vector4(T.x0, T.z0, T.w * T.cell, T.h * T.cell) },
  uSunXZ: { value: new THREE.Vector2(-SUN_DIR.x / SUN_DIR.y, -SUN_DIR.z / SUN_DIR.y) } };
const NOISE_GLSL = `
  uniform float uTime; uniform float uCloud; uniform vec2 uSunXZ;
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  float fbm3(vec2 p){ return 0.55*vn(p) + 0.3*vn(p*2.03+7.1) + 0.15*vn(p*4.1+3.3); }
  float cloudDensity(vec2 p, int oct){
    p = p * 0.0042 + vec2(uTime * 0.0016, uTime * 0.0006);
    float n = 0.5*vn(p) + 0.28*vn(p*2.1+5.2) + 0.14*vn(p*4.3+1.7);
    if (oct > 3) n += 0.08*vn(p*8.7+9.1);
    return smoothstep(0.54, 0.80, n);
  }
  float cloudShadow(vec2 wp){ return cloudDensity(wp + uSunXZ * 38.0, 3) * uCloud; }`;
function patch(mat, extraFrag, extraFragPre) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying float vTop;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vTop = step(0.02, abs(normal.y));');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying float vTop;\n' + NOISE_GLSL + (extraFragPre || ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + extraFrag);
  };
  mat.customProgramCacheKey = () => 'kapuluan' + (extraFrag || '').length;
}

/* ---------------- ocean ---------------- */
const oceanMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.16, metalness: 0.0 });
oceanMat.envMap = skyEnv; oceanMat.envMapIntensity = 1.0;
patch(oceanMat, `
  vec2 uvb = (vWp.xz - uGrid.xy) / uGrid.zw;
  float inside = step(0.0, uvb.x) * step(uvb.x, 1.0) * step(0.0, uvb.y) * step(uvb.y, 1.0);
  float sv = texture2D(uBathy, uvb).r;
  vec2 ed = min(uvb, 1.0 - uvb) * uGrid.zw; float edge = smoothstep(0.0, 70.0, min(ed.x, ed.y));
  float depthM = mix(6000.0, sv * sv * 6000.0, inside * edge);
  vec3 deepC = vec3(0.004, 0.05, 0.12), midC = vec3(0.01, 0.20, 0.30), shalC = vec3(0.05, 0.43, 0.47);
  vec3 wc = mix(deepC, midC, exp(-depthM / 900.0));
  wc = mix(wc, shalC, exp(-depthM / 45.0) * 0.85);
  float sh = 1.0 - 0.38 * cloudShadow(vWp.xz);
  diffuseColor.rgb = wc * sh;`,
`
  uniform sampler2D uBathy; uniform vec4 uGrid;
  vec2 wg(vec2 p, vec2 d, float k, float a, float sp, float dd){
    return normalize(d) * k * a * cos(dot(p, normalize(d)) * k + uTime * sp) * exp(-dd * k * 0.0026);
  }`);
{ // wave normals, added after the normal is set up
  const prev = oceanMat.onBeforeCompile;
  oceanMat.onBeforeCompile = (sh) => {
    prev(sh);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        float dd = length(vViewPosition);
        vec2 p = vWp.xz, g = vec2(0.0);
        g += wg(p, vec2( 1.0, 0.3), 0.55, 0.045, 0.9, dd);
        g += wg(p, vec2(-0.4, 1.0), 1.30, 0.035, 1.3, dd);
        g += wg(p, vec2( 0.8,-0.7), 3.10, 0.030, 1.9, dd);
        g += wg(p, vec2(-1.0,-0.2), 7.30, 0.026, 2.6, dd);
        g += wg(p, vec2( 0.2, 1.0), 16.0, 0.022, 3.4, dd);
        vec3 wn = vec3(-g.x, 0.0, -g.y) * 2.2;
        normal = normalize(normal + (viewMatrix * vec4(wn, 0.0)).xyz);
      }`);
  };
}
const ocean = new THREE.Mesh(new THREE.PlaneGeometry(24000, 24000, 1, 1), oceanMat);
ocean.rotation.x = -Math.PI / 2;
ocean.position.y = 0.5;
ocean.receiveShadow = true;
scene.add(ocean);

/* ---------------- clouds ---------------- */
const cloudMat = new THREE.MeshBasicMaterial({ color: 0xfff8ee, transparent: true, depthWrite: false });
patch(cloudMat, `
  float cd = cloudDensity(vWp.xz, 4);
  float dc = distance(cameraPosition, vWp);
  diffuseColor.a = cd * 0.78 * uCloud * smoothstep(30.0, 220.0, dc);`);
const clouds = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000, 1, 1), cloudMat);
clouds.rotation.x = -Math.PI / 2; clouds.position.set(MAP_CENTER.x, 38, MAP_CENTER.y);
clouds.renderOrder = 5; clouds.frustumCulled = false;
scene.add(clouds);

/* ---------------- regions (terrain meshes) ---------------- */
const TOP_Y = 1; // flat-top reference used by labels before terrain lookups
const PALETTE = ['#c98e50', '#b8793f', '#d6a062', '#a96a3b', '#cba46b', '#b5834a', '#d09852', '#a8703f', '#d9aa72', '#bd8a55',
  '#c4753f', '#b0803f', '#dcb078', '#a77a4a', '#c98e5a', '#b9824f', '#d4a05f', '#be7f48'];
const GOLD = new THREE.Color('#ffb340'), SELECT_TINT = new THREE.Color('#ffc545');
const CREAM = new THREE.Color('#f7ecd0'), LINE_HOT = new THREE.Color('#fff6d6'), LINE_SEL = new THREE.Color('#ffd25a');
const WHITE = new THREE.Color('#ffffff');

const regions = [], byId = {}, meshes = [], proxies = [];
const regionGroup = new THREE.Group();
scene.add(regionGroup);

const MAX_EDGE = 2.5; // km, terrain mesh resolution
function buildGeometry(polys) {
  const P = [], I = [];
  for (const poly of polys) {
    const n = poly.length / 2, off = P.length / 2, contour = [];
    for (let k = 0; k < n; k++) { P.push(poly[2 * k], poly[2 * k + 1]); contour.push(new THREE.Vector2(poly[2 * k], poly[2 * k + 1])); }
    const faces = THREE.ShapeUtils.triangulateShape(contour, []);
    for (const f of faces) I.push(off + f[0], off + f[1], off + f[2]);
  }
  // conforming refinement: split every edge longer than MAX_EDGE at its midpoint
  let tris = I;
  for (let pass = 0; pass < 9; pass++) {
    const mid = new Map(); let any = false;
    const nV = () => P.length / 2;
    const ek = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a);
    const split = (a, b) => {
      const dx = P[2 * a] - P[2 * b], dz = P[2 * a + 1] - P[2 * b + 1];
      if (dx * dx + dz * dz <= MAX_EDGE * MAX_EDGE) return -1;
      const k = ek(a, b); let m = mid.get(k);
      if (m === undefined) { m = nV(); P.push((P[2 * a] + P[2 * b]) / 2, (P[2 * a + 1] + P[2 * b + 1]) / 2); mid.set(k, m); any = true; }
      return m;
    };
    const out = [];
    for (let t = 0; t < tris.length; t += 3) {
      let a = tris[t], b = tris[t + 1], c = tris[t + 2];
      let mab = split(a, b), mbc = split(b, c), mca = split(c, a);
      const cnt = (mab >= 0) + (mbc >= 0) + (mca >= 0);
      if (cnt === 0) { out.push(a, b, c); continue; }
      if (cnt === 3) { out.push(a, mab, mca, mab, b, mbc, mca, mbc, c, mab, mbc, mca); continue; }
      // rotate so the unsplit edge (if any) is last
      if (cnt === 1) {
        if (mbc >= 0) { [a, b, c, mab, mbc, mca] = [b, c, a, mbc, mca, mab]; }
        else if (mca >= 0) { [a, b, c, mab, mbc, mca] = [c, a, b, mca, mab, mbc]; }
        out.push(a, mab, c, mab, b, c);
      } else {
        // make 'ca' the unsplit edge
        for (let r = 0; r < 3 && mca >= 0; r++) { [a, b, c, mab, mbc, mca] = [b, c, a, mbc, mca, mab]; }
        out.push(mab, b, mbc, a, mab, mbc, a, mbc, c);
      }
    }
    tris = out;
    if (!any) break;
  }
  const nv = P.length / 2;
  // heights
  const pos = [], idx = [];
  const topY = new Float32Array(nv);
  for (let v = 0; v < nv; v++) { topY[v] = surfaceY(P[2 * v], P[2 * v + 1]); pos.push(P[2 * v], topY[v], P[2 * v + 1]); }
  // fix winding to face up
  const edges = new Map();
  for (let t = 0; t < tris.length; t += 3) {
    let a = tris[t], b = tris[t + 1], c = tris[t + 2];
    const cr = (P[2 * b] - P[2 * a]) * (P[2 * c + 1] - P[2 * a + 1]) - (P[2 * b + 1] - P[2 * a + 1]) * (P[2 * c] - P[2 * a]);
    // in (x,z) with y up, an up-facing triangle has cross.y = (c-a)x(b-a) positive in xz => cr < 0
    if (cr > 0) { const tmp = b; b = c; c = tmp; }
    idx.push(a, b, c);
    for (const [u, w, o] of [[a, b, c], [b, c, a], [c, a, b]]) {
      const k = u < w ? u * 4194304 + w : w * 4194304 + u;
      const e = edges.get(k); if (e) e.n++; else edges.set(k, { n: 1, u, w, o });
    }
  }
  // walls on boundary edges
  let nVert = nv;
  for (const e of edges.values()) {
    if (e.n !== 1) continue;
    const { u, w, o } = e;
    const ax = P[2 * u], az = P[2 * u + 1], bx = P[2 * w], bz = P[2 * w + 1];
    const i0 = nVert++; pos.push(ax, topY[u], az);
    const i1 = nVert++; pos.push(bx, topY[w], bz);
    const i2 = nVert++; pos.push(bx, -0.5, bz);
    const i3 = nVert++; pos.push(ax, -0.5, az);
    // outward = away from the owning triangle's third vertex
    const mx = (ax + bx) / 2, mz = (az + bz) / 2;
    const ox = mx - P[2 * o], oz = mz - P[2 * o + 1];
    // normal of (i0,i1,i2) quad: (b-a) x (down) ; test and flip
    const ex = bx - ax, ez = bz - az;          // edge dir in xz
    const nx = -ez * -1, nz = ex * -1;         // (e x down) with down=(0,-1,0): (ex,0,ez)x(0,-1,0) = (ez, 0, -ex)
    const dot = ez * ox + (-ex) * oz;
    if (dot > 0) idx.push(i0, i3, i2, i0, i2, i1); else idx.push(i0, i1, i2, i0, i2, i3);
    void nx; void nz;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
/* land surface: colour from height, slope and the region's own tint, and the slope normal, all per pixel from the relief map */
const RELIEF_PRE = `
  uniform sampler2D uRelief; uniform vec4 uGrid; uniform vec3 uBase, uLow, uMid, uHi, uPeak, uRock;
  vec4 relief() { return texture2D(uRelief, (vWp.xz - uGrid.xy) / uGrid.zw); }
  vec3 reliefNormal(vec4 t) { vec2 s = (t.xy * 255.0 - 127.5) / 127.0; return vec3(s.x, sqrt(max(0.0, 1.0 - dot(s, s))), s.y); }
  vec3 landColor(vec4 t) {
    float e = t.b * t.b * ${T.maxLand.toFixed(1)};
    vec3 c = mix(uLow, uMid, 0.5 * smoothstep(0.0, 120.0, e) + 0.5 * smoothstep(120.0, 900.0, e));
    c = mix(mix(c, uHi, smoothstep(900.0, 1700.0, e)), uPeak, smoothstep(1700.0, 2600.0, e));
    return mix(c, uRock, clamp((1.0 - reliefNormal(t).y - 0.2) * 1.3, 0.0, 0.6));
  }`;
function landUniforms(base) {
  const mix = (hex, t) => ({ value: base.clone().lerp(new THREE.Color(hex), t) });
  return { uBase: { value: base }, uLow: mix('#a0a456', 0.5), uMid: mix('#4d6a32', 0.7), uHi: mix('#7b6a4c', 0.7), uPeak: mix('#d8ccb0', 1), uRock: mix('#8a7a62', 1) };
}

REGIONS.forEach((r, i) => {
  const linePts = [];
  const polyArea = r.polys.map((p) => {
    let a = 0;
    for (let k = 0, n = p.length / 2; k < n; k++) { const j = (k + 1) % n; a += p[2 * k] * p[2 * j + 1] - p[2 * j] * p[2 * k + 1]; }
    return Math.abs(a) / 2;
  });
  const total = polyArea.reduce((s, a) => s + a, 0);
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  r.polys.forEach((p, pi) => {
    const n = p.length / 2;
    for (let k = 0; k < n; k++) {
      const x = p[2 * k], z = p[2 * k + 1], j = (k + 1) % n, x2 = p[2 * j], z2 = p[2 * j + 1];
      // halve long edges exactly like buildGeometry does, so the line sits on the mesh edge
      const m = 2 ** Math.max(0, Math.ceil(Math.log2(Math.hypot(x2 - x, z2 - z) / MAX_EDGE)));
      for (let s = 0; s <= m; s++) {
        const lx = x + (x2 - x) * s / m, lz = z + (z2 - z) * s / m, ly = surfaceY(lx, lz) + 0.25;
        linePts.push(lx, ly, lz); if (s && s < m) linePts.push(lx, ly, lz);
      }
      if (polyArea[pi] > total * 0.03) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z); }
    }
  });
  const base = new THREE.Color(PALETTE[i % PALETTE.length]);
  const geo = buildGeometry(r.polys);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0.0, emissive: 0x000000, polygonOffset: true, polygonOffsetFactor: -i * 0.6, polygonOffsetUnits: -i * 2 });
  patch(mat, `
    vec4 rt = relief();
    diffuseColor.rgb *= mix(uBase * 0.55, landColor(rt), vTop);
    float dd = length(vViewPosition);
    float dn = fbm3(vWp.xz * 0.9);
    diffuseColor.rgb *= mix(1.0, 0.82 + 0.36 * dn, exp(-dd * 0.0022));
    diffuseColor.rgb *= 1.0 - 0.34 * cloudShadow(vWp.xz);`, RELIEF_PRE);
  const shared = mat.onBeforeCompile, land = landUniforms(base);
  mat.onBeforeCompile = (sh) => {
    shared(sh); Object.assign(sh.uniforms, land);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if (vTop > 0.5) normal = normalize((viewMatrix * vec4(reliefNormal(rt), 0.0)).xyz);`);
  };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true; mesh.receiveShadow = true;
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3));
  const lmat = new THREE.LineBasicMaterial({ color: CREAM.clone(), transparent: true });
  mesh.add(new THREE.LineSegments(lg, lmat));
  mesh.userData.regionIndex = i;
  regionGroup.add(mesh); meshes.push(mesh);
  { // cheap invisible slab: regions mode uses it to find candidate regions before testing the real terrain
    const shapes = r.polys.map((p) => { const sh = new THREE.Shape(); for (let k = 0; k < p.length / 2; k++) { if (k) sh.lineTo(p[2 * k], -p[2 * k + 1]); else sh.moveTo(p[2 * k], -p[2 * k + 1]); } return sh; });
    const pg = new THREE.ExtrudeGeometry(shapes, { depth: 20, bevelEnabled: false, curveSegments: 1 });
    pg.rotateX(-Math.PI / 2);
    const pm = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    pm.userData.regionIndex = i; pm.updateMatrixWorld(true); proxies.push(pm);
  }
  const ly = surfaceY(r.label[0], r.label[1]);
  const obj = { ...r, i, mesh, mat, lmat, base, hover: 0, sel: 0, area: total, label: r.label, labelY: ly,
    frame: { cx: (minX + maxX) / 2, cz: (minZ + maxZ) / 2, w: maxX - minX, h: maxZ - minZ } };
  regions.push(obj); byId[r.id] = obj;
});

/* ---------------- camera rig ---------------- */
const DEFAULT = { tx: MAP_CENTER.x, tz: MAP_CENTER.y, heading: 0, pitch: 55 * DEG, dist: 2000 };
const goal = { ...DEFAULT }, cur = { ...DEFAULT };
const MIN_D = 30, MAX_D = 2500, MIN_P = 25 * DEG, MAX_P = 80 * DEG;
let fly = null;

function clampGoal(g) {
  g.tx = clamp(g.tx, BOUNDS.minX, BOUNDS.maxX);
  g.tz = clamp(g.tz, BOUNDS.minZ, BOUNDS.maxZ);
  g.dist = clamp(g.dist, MIN_D, MAX_D);
  g.pitch = clamp(g.pitch, MIN_P, MAX_P);
}
const fwd = (h) => [Math.sin(h), -Math.cos(h)];     // ground direction the camera faces
const rgt = (h) => [Math.cos(h), Math.sin(h)];

function applyCamera() {
  const sinP = Math.sin(cur.pitch), cosP = Math.cos(cur.pitch);
  const [fx, fz] = fwd(cur.heading);
  camera.position.set(cur.tx - fx * cur.dist * sinP, cur.dist * cosP, cur.tz - fz * cur.dist * sinP);
  camera.lookAt(cur.tx, 0, cur.tz);
  scene.fog.near = cur.dist * 0.9;
  scene.fog.far = cur.dist * 3.2 + 600;
}
function kmPerPx() { return (2 * cur.dist * Math.tan(camera.fov * DEG / 2)) / innerHeight; }

function flyTo(to, ms = 1200) {
  const t = { ...goal, ...to }; clampGoal(t);
  fly = { from: { ...cur }, to: t, t0: performance.now(), ms };
}
function cancelFly() { if (fly) { Object.assign(goal, cur); fly = null; } }
function resetView() { flyTo({ ...DEFAULT, heading: Math.round(cur.heading / (2 * Math.PI)) * 2 * Math.PI }, 900); }

/* ---------------- sidebar helpers shared by every mode ---------------- */
const sbBody = $('#sb-body'), sbBack = $('#sb-back');
const hue = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h; };
function phStyle(name) {
  const h = hue(name), a = 18 + (h % 24), b = a + 14 + (h % 9);
  return `background:linear-gradient(135deg,hsl(${a} 62% 52%),hsl(${b} 66% 38%))`;
}
/* Photos with their credits (engine/data/photos.js), keyed by Wikipedia article title. No entry means no photo. */
const PHOTOS = window.PH_PHOTOS;
const extLink = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
const photoCredit = (p) => `${extLink(p.page, p.by)}, ${p.licenseUrl ? extLink(p.licenseUrl, p.license) : esc(p.license)}, via Wikimedia Commons`;
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const el = en.target;
    const img = new Image(); img.alt = el.dataset.alt || ''; img.decoding = 'async';
    img.onload = () => { el.appendChild(img); requestAnimationFrame(() => img.classList.add('in')); const f = el.querySelector('.fallback'); if (f) setTimeout(() => f.remove(), 400); };
    img.src = PHOTOS[el.dataset.wiki].small;
  });
}, { root: sbBody, rootMargin: '200px' });

function photoHTML(d, cls) {
  return `<div class="ph ${cls}" style="${phStyle(d.name)}" ${PHOTOS[d.wiki] ? `data-wiki="${esc(d.wiki)}" data-alt="${esc(d.name)}"` : ''}><div class="fallback">${esc(d.name)}</div></div>`;
}
function sourcesHTML(list, emptyText) {
  if (!list || !list.length) return emptyText ? `<details class="src"><summary>Sources</summary><p>${esc(emptyText)}</p></details>` : '';
  return `<details class="src"><summary>Sources</summary><ul>${list.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></li>`).join('')}</ul></details>`;
}
const listHTML = (tag, arr) => (arr && arr.length ? `<${tag}>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</${tag}>` : '');
/* one section of an item page, driven by the topic's `sections` list: text, chips, steps, list or facts */
function sectionHTML(sec, d) {
  const v = d[sec.key];
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '';
  let body = '';
  if (sec.type === 'text') body = String(v).split(/\n\n+/).map((t) => `<p>${esc(t)}</p>`).join('');
  else if (sec.type === 'chips') body = listHTML('ul class="chips"', v);
  else if (sec.type === 'steps') body = listHTML('ol', v);
  else if (sec.type === 'list') body = listHTML('ul', v);
  else if (sec.type === 'facts') body = `<dl class="facts">${v.map((f) => `<dt>${esc(f.label ?? f.k)}</dt><dd>${esc(f.value ?? f.v)}</dd>`).join('')}</dl>`;
  return `<div class="block"><h3>${esc(sec.title)}</h3>${body}</div>`;
}
/* the big photo on an item page, with its credit line */
function loadBigPhoto(d) {
  const big = sbBody.querySelector('.big'), p = PHOTOS[d.wiki];
  if (!p || !big) return;
  const img = new Image(); img.alt = d.name;
  img.onload = () => { big.appendChild(img); requestAnimationFrame(() => img.classList.add('in')); const f = big.querySelector('.fallback'); if (f) setTimeout(() => f.remove(), 400); };
  img.src = p.big;
  $('#credit-line').innerHTML = 'Photo: ' + photoCredit(p);
}
const sidebarOpen = () => { document.body.classList.add('sb-open'); $('#sidebar').classList.add('open'); };
const sidebarClose = () => { $('#sidebar').classList.remove('open'); document.body.classList.remove('sb-open'); };
const observePhotos = () => sbBody.querySelectorAll('[data-wiki]').forEach((el) => io.observe(el));

/* ---------------- what a mode gets to work with ---------------- */
const K = {
  THREE, scene, camera, renderer, canvas, regions, byId, meshes, proxies, BOUNDS, MAP_CENTER,
  WHITE, GOLD, CREAM, SELECT_TINT, LINE_HOT, LINE_SEL,
  $, esc, clamp, damp, ease, DEG, MIN_D, MAX_D, kmX, kmZ, surfaceY, cur, goal, flyTo, kmPerPx, fwd, rgt, resetView,
  get time() { return time; },
  ui: { sbBody, sbBack, photoHTML, sourcesHTML, listHTML, sectionHTML, loadBigPhoto, observePhotos, open: sidebarOpen, close: sidebarClose, phStyle },
  tip: $('#tip'),
};
/* Each topic draws into its own scene group, label layer and tools row, so switching is just show and hide.
   A topic is built the first time it is opened. */
let mode = null, active = null;
const built = {};
function build(cfg) {
  const own = { scene: new THREE.Group(), labelsEl: document.createElement('div'), toolsEl: document.createElement('div') };
  scene.add(own.scene); $('#labels').append(own.labelsEl); $('#tools').append(own.toolsEl);
  return { cfg, ...own, mode: Kapuluan.modes[cfg.mode](Object.assign(Object.create(K), own), cfg) };
}
function showLayer(t, on) { t.scene.visible = on; t.labelsEl.hidden = t.toolsEl.hidden = !on; }
function openTopic() {
  const cfg = topics.find((t) => '#' + t.slug === location.hash) || topics[0];
  if (active && active.cfg === cfg) return;
  if (active) {
    mode.hover(null); mode.deselect();
    showLayer(active, false);
    document.body.classList.remove('m-' + active.cfg.mode);
  }
  active = built[cfg.slug] = built[cfg.slug] || build(cfg);
  mode = active.mode;
  showLayer(active, true);
  document.body.classList.add('m-' + cfg.mode);
  // regions mode tints and lifts the shared terrain, so every topic starts from a clean one
  const lineOpacity = cfg.regionLineOpacity != null ? cfg.regionLineOpacity : (cfg.mode === 'regions' ? 0.8 : 0.38);
  for (const r of regions) {
    r.hover = r.sel = 0; r.mesh.position.y = 0;
    r.mat.color.copy(WHITE); r.mat.emissive.set(0); r.lmat.color.copy(CREAM); r.lmat.opacity = lineOpacity;
  }
  $('#brand b').textContent = cfg.title; $('#brand span').textContent = cfg.subtitle;
  document.title = `${cfg.title}: ${cfg.subtitle}`;
  search.value = ''; search.placeholder = cfg.searchHint; hideResults();
  document.querySelectorAll('#topics a').forEach((a) => a.setAttribute('aria-current', a.hash === '#' + cfg.slug));
  if (mode.resize) mode.resize(innerWidth, innerHeight);
  mode.measureLabels();
  needPick = true;
  /* small hook for testing and debugging: window.kapuluan */
  window.kapuluan = Object.assign({
    tris: () => meshes.reduce((n, m) => n + m.geometry.index.count / 3, 0),
    slug: cfg.slug, renderer, cur, goal, regions, resetView, camera, BOUNDS, K,
  }, mode.api || {});
}
$('#sb-close').onclick = () => mode.deselect();
$('#sb-back').onclick = () => mode.back();

/* ---------------- input ---------------- */
const keys = new Set();
const search = $('#search'), resultsEl = $('#results');
const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable); };
let resList = [], resOn = 0;
function hideResults() { resultsEl.style.display = 'none'; resList = []; }
addEventListener('keydown', (e) => {
  if ($('#credits').open) return;
  if (e.key === 'Escape') { if (document.activeElement === search) { search.blur(); hideResults(); } else mode.deselect(); return; }
  if (typing()) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const c = e.code;
  if (c === 'Space') { e.preventDefault(); resetView(); return; }
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyR', 'KeyF', 'KeyZ', 'KeyX', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c)) {
    e.preventDefault(); keys.add(c); cancelFly();
  }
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
let drag = null, ptr = { x: 0, y: 0, in: false }, needPick = false;
const tip = K.tip;
canvas.addEventListener('pointerdown', (e) => {
  canvas.focus({ preventScroll: true });
  if (document.activeElement !== search) search.blur();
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
    const k = kmPerPx(), [rx, rz] = rgt(goal.heading), [fx, fz] = fwd(goal.heading);
    const fk = k / Math.cos(cur.pitch);
    goal.tx += -rx * dx * k + fx * dy * fk * 1; goal.tz += -rz * dx * k + fz * dy * fk * 1;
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

/* ---------------- search box: the mode supplies matches ---------------- */
function runSearch() {
  const q = search.value.trim().toLowerCase();
  if (!q) return hideResults();
  resList = mode.search(q).slice(0, 8);
  resOn = 0;
  resultsEl.style.display = 'block';
  resultsEl.innerHTML = resList.length
    ? resList.map((e, i) => `<button data-i="${i}" class="${i === 0 ? 'on' : ''}">${esc(e.name)}<small>${e.sub}</small></button>`).join('')
    : `<div class="none">${esc(mode.searchNone || 'Nothing found.')}</div>`;
}
function chooseResult(i) {
  const e = resList[i]; if (!e) return;
  hideResults(); search.value = ''; search.blur();
  e.choose();
}
search.addEventListener('input', runSearch);
search.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); if (!resList.length) return;
    resOn = (resOn + (e.key === 'ArrowDown' ? 1 : -1) + resList.length) % resList.length;
    [...resultsEl.children].forEach((b, i) => b.classList.toggle('on', i === resOn));
  } else if (e.key === 'Enter') chooseResult(resOn);
  else if (e.key === 'Escape') { search.value = ''; hideResults(); search.blur(); }
});
resultsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) chooseResult(+b.dataset.i); });
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#top')) hideResults(); });

/* hint */
const hintKey = 'kapuluan-hint';
try { if (sessionStorage.getItem(hintKey) === '1') $('#hint').classList.add('gone'); } catch (e) {}
$('#hint-x').onclick = () => { $('#hint').classList.add('gone'); try { sessionStorage.setItem(hintKey, '1'); } catch (e) {} };

/* credits */
$('#photo-credits').innerHTML = Object.values(PHOTOS).sort((a, b) => a.file.localeCompare(b.file)).map((p) => `<li>${esc(p.file)}: ${photoCredit(p)}</li>`).join('');
$('#credit-open').onclick = () => $('#credits').showModal();
$('#credits').onclick = (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); };

/* ---------------- loop ---------------- */
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (mode.resize) mode.resize(w, h);
  mode.measureLabels();
}
$('#topics').innerHTML = topics.map((t) => `<a href="#${esc(t.slug)}">${esc(t.title)}<small>${esc(t.tab)}</small></a>`).join('');
addEventListener('hashchange', openTopic);
openTopic();
addEventListener('resize', resize);
resize();
applyCamera();

let last = performance.now(), time = 0, firstFrame = true;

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
  applyCamera();
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.1); last = now; time += dt;
  update(dt);
  const dragging = drag && drag.moved;
  if (ptr.in && !dragging && (mode.continuousPick || needPick)) { needPick = false; mode.hover(mode.pick(ptr.x, ptr.y)); }
  if (dragging) { mode.hover(null); tip.style.opacity = 0; canvas.style.cursor = 'grabbing'; }
  if (ptr.in) tip.style.left = ptr.x + 'px', tip.style.top = ptr.y + 'px';
  mode.update(dt);
  U.uTime.value = time;
  U.uCloud.value = clamp((cur.dist - 450) / 800, 0, 1);
  skyDome.position.copy(camera.position);
  renderer.render(scene, camera);
  mode.updateLabels();
  if (firstFrame) { firstFrame = false; mode.measureLabels(); $('#boot').classList.add('done'); }
}
requestAnimationFrame((t) => { last = t; frame(t); });
};
})();
