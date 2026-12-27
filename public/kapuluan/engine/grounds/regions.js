/* Ground "regions": land cut out by its region boundaries and painted from height and slope, on a sea coloured by its depth.
   Used by the Philippines. The "regions" mode needs this ground, because it lifts and tints one region at a time. */
(function () {
'use strict';
const { WAVES_GLSL, RELIEF_NORMAL_GLSL, refine, edgeKey, reliefPixels } = Kapuluan.kit;
const PALETTE = ['#c98e50', '#b8793f', '#d6a062', '#a96a3b', '#cba46b', '#b5834a', '#d09852', '#a8703f', '#d9aa72', '#bd8a55',
  '#c4753f', '#b0803f', '#dcb078', '#a77a4a', '#c98e5a', '#b9824f', '#d4a05f', '#be7f48'];
const CREAM = '#f7ecd0';
const MAX_EDGE = 2.5; // world units, terrain mesh resolution

Kapuluan.grounds.regions = function ({ THREE, scene, base, sky, T, terrain, rise, surfaceY, reliefTexture }) {
const regions = [], byId = {}, meshes = [], proxies = [];

/* ---------------- textures that the land and the sea share ---------------- */
const depths = new THREE.DataTexture(terrain.plane, T.w / 2, T.h / 2, THREE.RedFormat);
depths.minFilter = depths.magFilter = THREE.LinearFilter; depths.needsUpdate = true;
Object.assign(sky.U, { uBathy: { value: depths }, uRelief: { value: reliefTexture(reliefPixels(T, terrain.elev, rise)) },
  uGrid: { value: new THREE.Vector4(T.x0, T.z0, T.w * T.cell, T.h * T.cell) } });

/* ---------------- ocean ---------------- */
const oceanMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.16, metalness: 0.0 });
sky.reflect(oceanMat, 1.0);
sky.patch(oceanMat, `
  vec2 uvb = (vWp.xz - uGrid.xy) / uGrid.zw;
  float inside = step(0.0, uvb.x) * step(uvb.x, 1.0) * step(0.0, uvb.y) * step(uvb.y, 1.0);
  float sv = texture2D(uBathy, uvb).r;
  vec2 ed = min(uvb, 1.0 - uvb) * uGrid.zw; float edge = smoothstep(0.0, 70.0, min(ed.x, ed.y));
  float depthM = mix(6000.0, sv * sv * 6000.0, inside * edge);
  vec3 deepC = vec3(0.004, 0.05, 0.12), midC = vec3(0.01, 0.20, 0.30), shalC = vec3(0.05, 0.43, 0.47);
  vec3 wc = mix(deepC, midC, exp(-depthM / 900.0));
  wc = mix(wc, shalC, exp(-depthM / 45.0) * 0.85);
  float sh = 1.0 - 0.38 * cloudShadow(vWp.xz);
  diffuseColor.rgb = wc * sh;`, `
  uniform sampler2D uBathy; uniform vec4 uGrid;` + WAVES_GLSL, `
  normal = normalize(normal + (viewMatrix * vec4(waveNormal(vWp.xz, length(vViewPosition)), 0.0)).xyz);`);
const ocean = new THREE.Mesh(new THREE.PlaneGeometry(24000, 24000, 1, 1), oceanMat);
ocean.rotation.x = -Math.PI / 2;
ocean.position.y = 0.5;
ocean.receiveShadow = true;
scene.add(ocean);

/* ---------------- land meshes ---------------- */
function buildGeometry(polys) {
  const P = [], I = [];
  for (const poly of polys) {
    const n = poly.length / 2, off = P.length / 2, contour = [];
    for (let k = 0; k < n; k++) { P.push(poly[2 * k], poly[2 * k + 1]); contour.push(new THREE.Vector2(poly[2 * k], poly[2 * k + 1])); }
    const faces = THREE.ShapeUtils.triangulateShape(contour, []);
    for (const f of faces) I.push(off + f[0], off + f[1], off + f[2]);
  }
  const tris = refine(P, I, MAX_EDGE, 9);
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
      const k = edgeKey(u, w);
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
    const ex = bx - ax, ez = bz - az;          // edge direction in (x, z)
    const dot = ez * ox + (-ex) * oz;
    if (dot > 0) idx.push(i0, i3, i2, i0, i2, i1); else idx.push(i0, i1, i2, i0, i2, i3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
/* land surface: colour from height, slope and the region's own tint, and the slope normal, all per pixel from the relief map */
const LAND_GLSL = `
  uniform sampler2D uRelief; uniform vec4 uGrid; uniform vec3 uBase, uLow, uMid, uHi, uPeak, uRock;
  vec4 relief() { return texture2D(uRelief, (vWp.xz - uGrid.xy) / uGrid.zw); }` + RELIEF_NORMAL_GLSL + `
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

window[base.regions.name].forEach((r, i) => {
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
  const base0 = new THREE.Color(PALETTE[i % PALETTE.length]);
  const geo = buildGeometry(r.polys);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0.0, emissive: 0x000000, polygonOffset: true, polygonOffsetFactor: -i * 0.6, polygonOffsetUnits: -i * 2 });
  sky.patch(mat, `
    vec4 rt = relief();
    diffuseColor.rgb *= mix(uBase * 0.55, landColor(rt), vTop);
    float dd = length(vViewPosition);
    float dn = fbm3(vWp.xz * 0.9);
    diffuseColor.rgb *= mix(1.0, 0.82 + 0.36 * dn, exp(-dd * 0.0022));
    diffuseColor.rgb *= 1.0 - 0.34 * cloudShadow(vWp.xz);`, LAND_GLSL, `
    if (vTop > 0.5) normal = normalize((viewMatrix * vec4(reliefNormal(rt), 0.0)).xyz);`, landUniforms(base0));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true; mesh.receiveShadow = true;
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3));
  const lmat = new THREE.LineBasicMaterial({ color: CREAM, transparent: true });
  mesh.add(new THREE.LineSegments(lg, lmat));
  mesh.userData.regionIndex = i;
  scene.add(mesh); meshes.push(mesh);
  { // cheap invisible slab: regions mode uses it to find candidate regions before testing the real terrain
    const shapes = r.polys.map((p) => { const sh = new THREE.Shape(); for (let k = 0; k < p.length / 2; k++) { if (k) sh.lineTo(p[2 * k], -p[2 * k + 1]); else sh.moveTo(p[2 * k], -p[2 * k + 1]); } return sh; });
    const pg = new THREE.ExtrudeGeometry(shapes, { depth: 20, bevelEnabled: false, curveSegments: 1 });
    pg.rotateX(-Math.PI / 2);
    const pm = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    pm.userData.regionIndex = i; pm.updateMatrixWorld(true); proxies.push(pm);
  }
  const ly = surfaceY(r.label[0], r.label[1]);
  const obj = { ...r, i, mesh, mat, lmat, base: base0, hover: 0, sel: 0, area: total, label: r.label, labelY: ly,
    frame: { cx: (minX + maxX) / 2, cz: (minZ + maxZ) / 2, w: maxX - minX, h: maxZ - minZ } };
  regions.push(obj); byId[r.id] = obj;
});

let lifted = NaN;
return {
  regions, byId, meshes, proxies,
  /* The shadows are half of the work of a picture, so draw them again only while a region moves up or down. */
  update() {
    let now = 0;
    for (let i = 0; i < meshes.length; i++) now += meshes[i].position.y * (i + 1);
    if (Math.abs(now - lifted) < 1e-3) return;
    lifted = now; sky.still();
  },
  /* The "regions" mode tints and lifts the land, so every overlay starts from a clean one. */
  reset(cfg) {
    const opacity = cfg.mode === 'regions' ? 0.8 : 0.38;
    for (const r of regions) {
      r.hover = r.sel = 0; r.mesh.position.y = 0;
      r.mat.color.set('#ffffff'); r.mat.emissive.set(0); r.lmat.color.set(CREAM); r.lmat.opacity = opacity;
    }
  },
};
};
})();
