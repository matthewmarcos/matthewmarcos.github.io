/* Ground "regions": land cut out by its region boundaries and painted from height and slope, on a sea coloured by its depth.
   Used by the Philippines. The "regions" mode needs this ground, because it lifts and tints one region at a time. */
(function () {
'use strict';
const { WAVES_GLSL, RELIEF_NORMAL_GLSL, refine, evenOut, decodeRegions } = Kapuluan.kit;
const PALETTE = ['#c98e50', '#b8793f', '#d6a062', '#a96a3b', '#cba46b', '#b5834a', '#d09852', '#a8703f', '#d9aa72', '#bd8a55',
  '#c4753f', '#b0803f', '#dcb078', '#a77a4a', '#c98e5a', '#b9824f', '#d4a05f', '#be7f48'];
const CREAM = '#f7ecd0';
const MAX_EDGE = 2.5, SOFT_EDGE = 7; // world units, terrain mesh resolution, and that of the first view from far away

Kapuluan.grounds.regions = async function ({ THREE, scene, camera, renderer, base, sky, heights }) {
const regions = [], byId = {};
/* what the land and the sea share; the values come with the heights */
Object.assign(sky.U, { uBathy: { value: null }, uRelief: { value: null }, uGrid: { value: null }, uMaxLand: { value: 0 } });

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
const signedArea = (p) => { let a = 0; for (let k = 0, j = p.length - 2; k < p.length; j = k, k += 2) a += p[j] * p[k + 1] - p[k] * p[j + 1]; return a / 2; };

/* One region: its top in small triangles, a wall along its rings down to the sea, and the line on the edge between them.
   Heights are not known yet. Here y is the height above the ground, and only the foot of a wall, below 0, is at its final place. */
function cutLand(mesh, rings, edge) {
  const P = [], I = [], wall = [], out = [], line = [];
  for (const ring of rings) {
    const off = P.length / 2, contour = [];
    for (let k = 0; k < ring.length; k += 2) { P.push(ring[k], ring[k + 1]); contour.push(new THREE.Vector2(ring[k], ring[k + 1])); }
    for (const f of THREE.ShapeUtils.triangulateShape(contour, [])) I.push(off + f[0], off + f[1], off + f[2]);
  }
  const idx = refine(P, I, edge, 9), top = idx.length, n = P.length / 2;
  if (edge === MAX_EDGE) evenOut(P, idx);
  for (let t = 0; t < top; t += 3) { const b = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = b; } // make it face up
  for (const ring of rings) {
    const side = -Math.sign(signedArea(ring)); // the walls face into the region, so from outside there is no cliff on the coast
    for (let k = 0, j = ring.length - 2; k < ring.length; j = k, k += 2) {
      const x = ring[j], z = ring[j + 1], dx = ring[k] - x, dz = ring[k + 1] - z, len = Math.hypot(dx, dz);
      const m = 2 ** Math.max(0, Math.ceil(Math.log2(len / edge))); // halve long edges exactly like refine does, so that all three meet
      for (let s = 0; s <= m; s++) {
        const lx = x + dx * s / m, lz = z + dz * s / m, v = n + wall.length / 3;
        line.push(lx, 0.25, lz); if (s && s < m) line.push(lx, 0.25, lz);
        wall.push(lx, 0, lz, lx, -0.5, lz); out.push(side * dz, 0, -side * dx, side * dz, 0, -side * dx);
        if (s < m && side > 0) idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); else if (s < m) idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
      }
    }
  }
  const pos = new Float32Array(3 * n + wall.length), nor = new Float32Array(pos.length), land = mesh.geometry;
  for (let v = 0; v < n; v++) { pos[3 * v] = P[2 * v]; pos[3 * v + 2] = P[2 * v + 1]; }
  pos.set(wall, 3 * n); nor.set(out, 3 * n);
  land.setAttribute('position', new THREE.BufferAttribute(pos, 3)); land.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  land.setIndex(idx);
  mesh.children[0].geometry.setAttribute('position', new THREE.Float32BufferAttribute(line, 3));
  return top;
}
/* Put the land at its heights. Each corner of the first `top` triangles gets the sum of the slopes around it as its normal. */
function raiseLand(mesh, top, surfaceY) {
  const land = mesh.geometry, pos = land.attributes.position.array, nor = land.attributes.normal.array, idx = land.index.array;
  for (const p of [pos, mesh.children[0].geometry.attributes.position.array]) for (let v = 0; v < p.length; v += 3) if (p[v + 1] >= 0) p[v + 1] += surfaceY(p[v], p[v + 2]);
  for (let t = 0; t < top; t += 3) {
    const a = 3 * idx[t], b = 3 * idx[t + 1], c = 3 * idx[t + 2];
    const ux = pos[c] - pos[b], uy = pos[c + 1] - pos[b + 1], uz = pos[c + 2] - pos[b + 2], vx = pos[a] - pos[b], vy = pos[a + 1] - pos[b + 1], vz = pos[a + 2] - pos[b + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    nor[a] += nx; nor[a + 1] += ny; nor[a + 2] += nz; nor[b] += nx; nor[b + 1] += ny; nor[b + 2] += nz; nor[c] += nx; nor[c + 1] += ny; nor[c + 2] += nz;
  }
  land.normalizeNormals();
}
/* land surface: colour from height, slope and the region's own tint, and the slope normal, all per pixel from the relief map */
const LAND_GLSL = `
  uniform sampler2D uRelief; uniform vec4 uGrid; uniform float uMaxLand; uniform vec3 uBase, uLow, uMid, uHi, uPeak, uRock;
  vec4 relief() { return texture2D(uRelief, (vWp.xz - uGrid.xy) / uGrid.zw); }` + RELIEF_NORMAL_GLSL + `
  vec3 landColor(vec4 t) {
    float e = t.b * t.b * uMaxLand;
    vec3 c = mix(uLow, uMid, 0.5 * smoothstep(0.0, 120.0, e) + 0.5 * smoothstep(120.0, 900.0, e));
    c = mix(mix(c, uHi, smoothstep(900.0, 1700.0, e)), uPeak, smoothstep(1700.0, 2600.0, e));
    return mix(c, uRock, clamp((1.0 - reliefNormal(t).y - 0.2) * 1.3, 0.0, 0.6));
  }`;
function landUniforms(base) {
  const mix = (hex, t) => ({ value: base.clone().lerp(new THREE.Color(hex), t) });
  return { uBase: { value: base }, uLow: mix('#a0a456', 0.5), uMid: mix('#4d6a32', 0.7), uHi: mix('#7b6a4c', 0.7), uPeak: mix('#d8ccb0', 1), uRock: mix('#8a7a62', 1) };
}

await Kapuluan.loadScript((base.soft || base.regions).file);
decodeRegions(base.soft ? window[base.soft.name].regions : window[base.regions.name]).forEach((r, i) => {
  const { rings } = r, areas = rings.map((p) => Math.abs(signedArea(p))), total = areas.reduce((s, a) => s + a, 0);
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  rings.filter((p, k) => areas[k] > total * 0.03).forEach((p) => {
    for (let k = 0; k < p.length; k += 2) { minX = Math.min(minX, p[k]); maxX = Math.max(maxX, p[k]); minZ = Math.min(minZ, p[k + 1]); maxZ = Math.max(maxZ, p[k + 1]); }
  });
  const base0 = new THREE.Color(PALETTE[i % PALETTE.length]);
  // Two regions can touch at the same depth, so each one is a little nearer than the one before. The factor stays 0: with it, a slope that is
  // nearly edge-on comes through the ridge in front of it as a dark line.
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0.0, emissive: 0x000000, polygonOffset: true, polygonOffsetUnits: -i * 2 });
  sky.patch(mat, `
    vec4 rt = relief();
    diffuseColor.rgb *= mix(uBase * 0.55, landColor(rt), vTop);
    float dd = length(vViewPosition);
    float dn = fbm3(vWp.xz * 0.9);
    diffuseColor.rgb *= mix(1.0, 0.82 + 0.36 * dn, exp(-dd * 0.0022));
    diffuseColor.rgb *= 1.0 - 0.34 * cloudShadow(vWp.xz);`, LAND_GLSL, `
    if (vTop > 0.5) normal = normalize((viewMatrix * vec4(reliefNormal(rt), 0.0)).xyz);`, landUniforms(base0));
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  mesh.castShadow = true; mesh.receiveShadow = true;
  const lmat = new THREE.LineBasicMaterial({ color: CREAM, transparent: true });
  mesh.add(new THREE.LineSegments(new THREE.BufferGeometry(), lmat));
  scene.add(mesh);
  const obj = { ...r, i, mesh, mat, lmat, base: base0, hover: 0, sel: 0, area: total,
    frame: { cx: (minX + maxX) / 2, cz: (minZ + maxZ) / 2, w: maxX - minX, h: maxZ - minZ } };
  regions.push(obj); byId[r.id] = obj;
});
renderer.compile(scene, camera); // the graphics driver makes the shaders while the work below goes on
const tops = regions.map((r) => cutLand(r.mesh, r.rings, base.soft ? SOFT_EDGE : MAX_EDGE));

const W = await heights, { T, surfaceY, relief } = W;
function paint() {
  const depths = new THREE.DataTexture(W.terrain.plane, W.T.w / 2, W.T.h / 2, THREE.RedFormat), old = [sky.U.uBathy.value, sky.U.uRelief.value];
  depths.minFilter = depths.magFilter = THREE.LinearFilter; depths.needsUpdate = true;
  sky.U.uBathy.value = depths; sky.U.uRelief.value = relief();
  if (old[0]) { old[0].dispose(); old[1].release(); }
}
paint(); sky.U.uMaxLand.value = T.maxLand;
sky.U.uGrid.value = new THREE.Vector4(T.x0, T.z0, T.w * T.cell, T.h * T.cell);
regions.forEach((r, i) => { r.labelY = surfaceY(r.label[0], r.label[1]); raiseLand(r.mesh, tops[i], surfaceY); });

let lifted = NaN;
return {
  regions, byId,
  /* The sharp heights are in place. Cut the land again along the sharp coasts, one region at a time, so that the map does not stop. */
  async sharpen(idle) {
    paint();
    const sharp = decodeRegions(window[base.regions.name]);
    for (const r of regions) {
      await idle();
      const { rings } = sharp.find((s) => s.id === r.id);
      r.mesh.geometry.dispose(); r.mesh.children[0].geometry.dispose();
      raiseLand(r.mesh, cutLand(r.mesh, rings, MAX_EDGE), surfaceY);
      r.mesh.geometry.computeBoundingSphere(); r.mesh.children[0].geometry.computeBoundingSphere();
      r.rings = rings; r.labelY = surfaceY(...r.label);
    }
    sky.still();
  },
  /* The shadows are half of the work of a picture, so draw them again only while a region moves up or down. */
  update() {
    let now = 0;
    for (const r of regions) now += r.mesh.position.y * (r.i + 1);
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
