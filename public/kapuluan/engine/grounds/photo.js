/* Ground "photo": one height grid with a satellite picture on it. Rivers, lakes and the sea are part of the grid and get moving water.
   Used by regional maps such as Metro Manila. base.pictures has a small picture for the first view, the same one at full size, which takes its place,
   and optionally a sharper one of a part of the map, for when the camera comes near.
   Past the edge of the map the land goes into haze, because the data stops there. */
(function () {
'use strict';
const { WAVES_GLSL, RELIEF_NORMAL_GLSL, bytesOf } = Kapuluan.kit;
const CHUNKS = 8, CELLS = 128, SOFT_CELLS = 32;   // the grid is 8 x 8 meshes, so the camera draws only those in view
const FADE = 110;                // world units from the edge of the map to full haze

const PRE = `
  uniform sampler2D uRelief, uWide, uClose; uniform vec4 uGrid, uCloseBox; uniform float uCloseOn;` + WAVES_GLSL + RELIEF_NORMAL_GLSL + `
  float edgeFade(vec2 p) { // rounded corners and an uneven line, so that it reads as mist and not as the edge of a table
    vec2 e = max(vec2(0.0), 1.0 - min(p - uGrid.xy, uGrid.xy + uGrid.zw - p) / ${FADE.toFixed(1)});
    return 1.0 - smoothstep(0.25, 0.92, length(e) + (fbm3(p * 0.02) - 0.5) * 0.35);
  }`;
const COLOR = `
  vec4 rt = texture2D(uRelief, (vWp.xz - uGrid.xy) / uGrid.zw);
  float water = smoothstep(0.35, 0.75, rt.a);
  vec3 pic = texture2D(uWide, (vWp.xz - uGrid.xy) / uGrid.zw).rgb;
  vec2 uvc = (vWp.xz - uCloseBox.xy) / uCloseBox.zw;
  vec2 ec = min(uvc, 1.0 - uvc);
  float near = smoothstep(0.0, 0.03, min(ec.x, ec.y)) * uCloseOn;
  if (near > 0.0) pic = mix(pic, texture2D(uClose, uvc).rgb, near);
  float dd = length(vViewPosition);
  diffuseColor.rgb = pic * mix(1.0, 0.72, water);
  diffuseColor.rgb *= 1.0 - 0.36 * cloudShadow(vWp.xz);`;
const NORMAL = `
  normal = normalize((viewMatrix * vec4(mix(reliefNormal(rt), normalize(vec3(0.0, 1.0, 0.0) + waveNormal(vWp.xz * 1.6, dd) * 0.45), water), 0.0)).xyz);
  roughnessFactor = mix(0.96, 0.24, water);`;

Kapuluan.grounds.photo = async function ({ THREE, scene, camera, base, sky, heights, redraw, renderer, lonX, latZ, MAP_CENTER }) {
const [first, wide, close] = base.pictures;
const blobs = {};   // the pictures that are here, by file
const firstPicture = loadPicture(base.soft ? { ...base.soft, part: 'picture' } : first);
firstPicture.catch(() => {}); // reported below
const W = await heights, { T, surfaceY, relief } = W;
const width = T.w * T.cell, depth = T.h * T.cell;
const boxOf = (a) => new THREE.Vector4(lonX(a.west), latZ(a.north), lonX(a.east) - lonX(a.west), latZ(a.south) - latZ(a.north));
const blank = new THREE.DataTexture(new Uint8Array([90, 100, 80, 255]), 1, 1); blank.needsUpdate = true;
const own = {
  uRelief: { value: relief(W.terrain.plane) },
  uWide: { value: blank }, uClose: { value: blank }, uCloseOn: { value: 0 },
  uGrid: { value: new THREE.Vector4(T.x0, T.z0, width, depth) }, uCloseBox: { value: close ? boxOf(close.area) : new THREE.Vector4(0, 0, 1, 1) },
};
/* A bitmap decodes outside the main thread. The GPU then has the only copy, because the bitmap of a large picture is 64 MB. */
async function loadPicture(spec) {
  await Kapuluan.loadScript(spec.file);
  if (!blobs[spec.file]) {
    const [, type, text] = (spec.part ? window[spec.name][spec.part] : window[spec.name]).split(/[:;,]/).filter((p) => p !== 'base64');
    blobs[spec.file] = new Blob([bytesOf(text)], { type });
    if (!spec.part) delete window[spec.name]; // the picture is smaller than its text
  }
  const blob = blobs[spec.file];
  const t = new THREE.Texture();
  t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  t.onUpdate = () => t.image.close();
  const decode = async () => { t.image = null; t.image = await createImageBitmap(blob); t.needsUpdate = true; renderer.initTexture(t); }; // now, because a hidden map is not drawn
  const again = () => decode().catch(() => setTimeout(() => redraw.has(again) && again(), 3000));
  await decode(); redraw.add(again);
  t.addEventListener('dispose', () => redraw.delete(again));
  return t;
}
/* Get a picture once the map shows. The map is complete without it, so after a failure just try again later. */
function later(spec, show) {
  let asked = false;
  const get = () => {
    if (asked) return;
    asked = true;
    loadPicture(spec).then(show).catch(() => setTimeout(get.reset, 30000));
  };
  get.reset = () => { asked = false; };
  return get;
}
const hazeEdge = (mat, fade) => { // runs after the fog, in the same colour space as the fog
  const before = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh) => {
    before(sh);
    sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', '#include <fog_fragment>\ngl_FragColor.rgb = mix(fogColor, gl_FragColor.rgb, ' + fade + ');');
  };
};

const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
sky.patch(mat, COLOR, PRE, NORMAL, own);
hazeEdge(mat, 'edgeFade(vWp.xz)');
/* the shape of one mesh of the grid, for a grid of `cells` by `cells` */
function shapes(cells) {
  const n = cells + 1, up = new Int8Array(n * n * 4), idx = new Uint16Array(cells * cells * 6);   // all meshes share these
  for (let v = 0; v < n * n; v++) up[4 * v + 1] = 127;
  for (let j = 0, k = 0; j < cells; j++) for (let i = 0; i < cells; i++) {
    const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
    idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d;
  }
  const normals = new THREE.BufferAttribute(up, 4, true), index = new THREE.BufferAttribute(idx, 1);
  return (cx, cz) => {
    const pos = new Float32Array(n * n * 3), geo = new THREE.BufferGeometry();
    for (let j = 0, v = 0; j < n; j++) for (let i = 0; i < n; i++, v += 3) {
      const x = T.x0 + (cx + i / cells) * width / CHUNKS, z = T.z0 + (cz + j / cells) * depth / CHUNKS;
      pos[v] = x; pos[v + 1] = surfaceY(x, z); pos[v + 2] = z;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', normals); geo.setIndex(index);
    return geo;
  };
}
const chunks = [], shape = shapes(base.soft ? SOFT_CELLS : CELLS);
for (let cz = 0; cz < CHUNKS; cz++) for (let cx = 0; cx < CHUNKS; cx++) {
  const mesh = new THREE.Mesh(shape(cx, cz), mat);
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh); chunks.push(mesh);
}
{ // haze outside the map
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff });
  hazeEdge(m, '0.0');
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(24000, 24000), m);
  outside.rotation.x = -Math.PI / 2; outside.position.set(MAP_CENTER.x, 0.4, MAP_CENTER.y);
  scene.add(outside);
}

renderer.compile(scene, camera); // the graphics driver makes the shaders while the picture still loads
sky.still(); // the land does not move, so one shadow picture for each position of the sun is enough
own.uWide.value = await firstPicture;
let widest = base.soft ? 0 : first.w; // of the pictures of the whole map that are here
const better = (spec) => later(spec, (t) => { if (spec.w < widest) { t.dispose(); return; } widest = spec.w; own.uWide.value.dispose(); own.uWide.value = t; });
const addFirst = base.soft ? better(first) : () => {}, addWide = better(wide);
let spare = false, closeUp = !close;   // the sharper picture is here, or there is none
const addClose = close && later(close, (t) => { own.uClose.value = t; own.uCloseOn.value = 1; closeUp = true; });
const box = own.uCloseBox.value, overClose = (x, z) => close && x > box.x && x < box.x + box.z && z > box.y && z < box.y + box.w;
return {
  /* The sharp heights are in place. */
  async sharpen(idle) {
    own.uRelief.value.release(); own.uRelief.value = relief(W.terrain.plane);
    const sharp = shapes(CELLS), old = chunks.map((m) => m.geometry);
    for (let i = 0; i < chunks.length; i++) { if (i % 4 === 0) await idle(); chunks[i].geometry = sharp(i % CHUNKS, Math.floor(i / CHUNKS)); }
    for (const g of old) g.dispose();
    sky.still();
  },
  /* Another base map opens. A phone has not enough memory for the sharp pictures of two maps. This one comes back from its Blob, with no download. */
  leave() {
    if (!own.uCloseOn.value) return;
    own.uCloseOn.value = 0; own.uClose.value.dispose(); own.uClose.value = blank; closeUp = false; addClose.reset();
  },
  update(cur) {
    addFirst();
    if (!base.soft) addWide(); // from the start distance of the others, the first picture is as sharp as the screen
    // near the ground, get the picture of the place in view before the one of the whole map
    const cityFirst = overClose(cur.tx, cur.tz) && cur.dist < (close.from || 1100);
    if (cityFirst) addClose();
    if ((spare || cur.dist < 0.8 * base.camera.start * base.unitsPerKm) && (closeUp || !cityFirst)) addWide();
  },
  /* Everything else is here, so there is time for the large picture too. */
  rest() { spare = true; },
};
};
})();
