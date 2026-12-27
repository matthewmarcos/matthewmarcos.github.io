/* Kapuluan sky: sun, sky dome, haze, clouds and rain for one base map.
   setSky({ hour, weather }) changes the time of day and the weather. A base map that never calls it keeps its first look. */
(function () {
'use strict';
const { clamp } = Kapuluan.kit;
const DEG = Math.PI / 180;

/* cover: how low the cloud threshold is. sun, ambient: light factors. haze: how near the fog starts (1 is normal). */
const WEATHER = {
  clear: { cover: 0.66, cloudAlpha: 0.7, sun: 1, ambient: 1, haze: 1, grey: 0, rain: 0 },
  fair: { cover: 0.54, cloudAlpha: 1, sun: 1, ambient: 1, haze: 1, grey: 0, rain: 0 },
  cloudy: { cover: 0.36, cloudAlpha: 1.1, sun: 0.55, ambient: 1.05, haze: 0.8, grey: 0.5, rain: 0 },
  rain: { cover: 0.26, cloudAlpha: 1.15, sun: 0.22, ambient: 0.7, haze: 0.55, grey: 0.85, rain: 1 },
};
/* sun colour and sky colours by the height of the sun, in degrees */
const LIGHT = [
  { at: -14, sun: '#5b74b8', power: 1.0, horizon: [0.13, 0.17, 0.29], zenith: [0.03, 0.05, 0.14], ambient: 0.75 },
  { at: -3, sun: '#c98a8e', power: 1.7, horizon: [0.46, 0.40, 0.46], zenith: [0.12, 0.17, 0.36], ambient: 0.85 },
  { at: 4, sun: '#ff9f5e', power: 3.6, horizon: [0.78, 0.60, 0.50], zenith: [0.20, 0.32, 0.56], ambient: 0.9 },
  { at: 14, sun: '#ffcf94', power: 3.9, horizon: [0.78, 0.76, 0.70], zenith: [0.17, 0.38, 0.70], ambient: 0.95 },
  { at: 30, sun: '#ffe9c8', power: 3.6, horizon: [0.68, 0.80, 0.84], zenith: [0.16, 0.41, 0.77], ambient: 0.95 },
  { at: 55, sun: '#fff4e2', power: 3.3, horizon: [0.66, 0.81, 0.85], zenith: [0.16, 0.41, 0.78], ambient: 0.95 },
];

/* Where the sun stands over a place at a local solar hour. Returns a unit vector: x east, y up, z south. */
function sunVector(lat, hour, dayOfYear) {
  const decl = -23.44 * Math.cos(2 * Math.PI * (dayOfYear + 10) / 365) * DEG, h = (hour - 12) * 15 * DEG, p = lat * DEG;
  return [-Math.cos(decl) * Math.sin(h), Math.sin(p) * Math.sin(decl) + Math.cos(p) * Math.cos(decl) * Math.cos(h),
    -(Math.cos(p) * Math.sin(decl) - Math.sin(p) * Math.cos(decl) * Math.cos(h))];
}

const NOISE_GLSL = `
  uniform float uTime; uniform float uCloud; uniform vec2 uSunXZ; uniform float uCover;
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  float fbm3(vec2 p){ return 0.55*vn(p) + 0.3*vn(p*2.03+7.1) + 0.15*vn(p*4.1+3.3); }
  float cloudNoise(vec2 p, int oct){
    p = p * 0.0042 + vec2(uTime * 0.0016, uTime * 0.0006);
    float n = 0.5*vn(p) + 0.28*vn(p*2.1+5.2) + 0.14*vn(p*4.3+1.7);
    if (oct > 3) n += 0.08*vn(p*8.7+9.1);
    return n;
  }
  float cloudDensity(vec2 p, int oct){ return smoothstep(uCover, uCover + 0.26, cloudNoise(p, oct)); }
  float cloudShadow(vec2 wp){ return cloudDensity(wp + uSunXZ * 38.0, 3) * uCloud; }`;

Kapuluan.createSky = function ({ THREE, scene, renderer, base, bounds, center }) {
  const HAZE = new THREE.Color('#a9cfd8');
  scene.background = HAZE.clone();
  scene.fog = new THREE.Fog(HAZE.clone(), 1000, 5000);
  const pmrem = new THREE.PMREMGenerator(renderer);

  /* sky: a gradient dome, also baked into the environment map for reflections */
  const skyU = { uHorizon: { value: new THREE.Vector3(0.66, 0.81, 0.85) }, uZenith: { value: new THREE.Vector3(0.16, 0.41, 0.78) }, uGround: { value: new THREE.Vector3(0.08, 0.24, 0.32) }, uFog: { value: scene.fog.color }, uMelt: { value: 0 } };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vD; uniform vec3 uHorizon, uZenith, uGround, uFog; uniform float uMelt;
      void main(){
        float h = clamp(normalize(vD).y, -1.0, 1.0);
        vec3 c = mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.45));
        c = mix(c, uGround, smoothstep(0.0, -0.35, h));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(uFog, 1.0)).rgb, uMelt * (1.0 - smoothstep(0.0, 0.16, h)));
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(9000, 24, 12), skyMat);
  dome.renderOrder = -10; dome.frustumCulled = false;
  scene.add(dome);
  const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12), skyMat));
  let env = null;
  const reflectors = [];  // materials that carry their own envMap
  function bakeEnvironment() {
    const old = env;
    env = pmrem.fromScene(envScene, 0.02);
    scene.environment = env.texture;
    for (const m of reflectors) m.envMap = env.texture;
    if (old) old.dispose();
  }
  if (!base.sky) bakeEnvironment(); // else set() does it, below
  scene.environmentIntensity = 0.45;

  /* lights */
  const hemi = new THREE.HemisphereLight(0xdcecff, 0x4b4a32, 0.85);
  const sunDir = new THREE.Vector3(-1000, 900, 420).normalize();
  const sun = new THREE.DirectionalLight(0xfff0d6, 3.4);
  const target = new THREE.Vector3(center.x, 0, center.y);
  const placeSun = () => sun.position.copy(sunDir).multiplyScalar(1800).add(target);
  placeSun();
  sun.target.position.copy(target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  {
    const c = sun.shadow.camera; // fitted to the map
    const half = Math.hypot(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ) / 2 * 0.98;
    c.left = -half; c.right = half; c.top = half; c.bottom = -half; c.near = 200; c.far = 4000;
    sun.shadow.bias = -0.001; sun.shadow.normalBias = 2.2; sun.shadow.radius = 2;
  }
  scene.add(hemi, sun, sun.target);

  /* Uniforms that every patched material shares. The ground adds its own textures to this object. */
  const U = { uTime: { value: 0 }, uCloud: { value: 1 }, uCover: { value: 0.54 }, uCloudAlpha: { value: 1 }, uCloudTint: { value: new THREE.Color(1, 1, 1) },
    uSunXZ: { value: new THREE.Vector2(-sunDir.x / sunDir.y, -sunDir.z / sunDir.y) } };
  /* Add world position, noise and cloud shadow to a built-in material, then run `color` after its base colour. */
  function patch(mat, color, declare = '', normal = '', own = {}) {
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, own);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying float vTop;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vTop = step(0.02, abs(normal.y));');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying float vTop;\n' + NOISE_GLSL + declare)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + color)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normal);
    };
    mat.customProgramCacheKey = () => 'kapuluan' + color + declare + normal;
  }

  /* clouds: one sheet, or a stack of sheets that gets thinner toward the top and so reads as a volume */
  const C = { from: 450, to: 1250, layers: 1, height: 38, gap: 5, ...base.clouds };
  const clouds = new THREE.Group();
  for (let i = 0; i < C.layers; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xfff8ee, transparent: true, depthWrite: false });
    const up = C.layers > 1 ? i / (C.layers - 1) : 0;
    patch(mat, C.layers === 1 ? `
      float cd = cloudDensity(vWp.xz, 4);
      float dc = distance(cameraPosition, vWp);
      diffuseColor.a = cd * 0.78 * uCloud * uCloudAlpha * smoothstep(30.0, 220.0, dc);
      diffuseColor.rgb *= uCloudTint;` : `
      float cn = cloudNoise(vWp.xz, 4);
      float cut = uCover + ${(0.02 + 0.17 * up * up).toFixed(3)};
      float cd = smoothstep(cut, cut + 0.16, cn);
      float dc = distance(cameraPosition, vWp);
      diffuseColor.a = cd * ${(0.42 - 0.1 * up).toFixed(3)} * uCloud * uCloudAlpha * smoothstep(40.0, 260.0, dc);
      diffuseColor.rgb *= uCloudTint * ${(0.72 + 0.32 * up).toFixed(3)};`, '\n uniform float uCloudAlpha; uniform vec3 uCloudTint;');
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000, 1, 1), mat);
    sheet.rotation.x = -Math.PI / 2; sheet.position.set(center.x, C.height + i * C.gap, center.y);
    sheet.renderOrder = 5 + i * 0.01; sheet.frustumCulled = false;
    clouds.add(sheet);
  }
  scene.add(clouds);

  /* rain: short lines in a box that moves with the camera, made on first use */
  let rain = null;
  function makeRain() {
    const N = 1400, pos = new Float32Array(N * 6);
    let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < N; i++) {
      const x = rnd() * 2 - 1, y = rnd(), z = -0.25 - rnd() * 0.75;
      pos.set([x, y, z, x, y + 0.02 + 0.02 * rnd(), z], i * 6);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, fog: false, uniforms: { uTime: U.uTime, uRain: { value: 0 } },
      vertexShader: `uniform float uTime; varying float vA;
        void main(){ vec3 p = position; float top = p.y - fract(uTime * 0.9); top += step(top, 0.0) ; 
          vec4 v = vec4((p.x + (top - 0.5) * 0.06) * 1.9 * -p.z, (top * 2.0 - 1.0) * 0.55 * -p.z * 1.4, p.z, 1.0);
          vA = 1.0 + p.z * 0.6; gl_Position = projectionMatrix * vec4(v.xyz * 40.0, 1.0); }`,
      fragmentShader: 'uniform float uRain; varying float vA; void main(){ gl_FragColor = vec4(0.80, 0.87, 0.94, 0.34 * vA * uRain); }',
    });
    rain = new THREE.LineSegments(geo, mat); rain.frustumCulled = false; rain.renderOrder = 30;
    scene.add(rain);
  }

  const mixN = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => a.map((v, i) => mixN(v, b[i], t));
  function lightAt(elevation) {
    const e = clamp(elevation, LIGHT[0].at, LIGHT[LIGHT.length - 1].at);
    const i = Math.max(1, LIGHT.findIndex((l) => l.at >= e)), a = LIGHT[i - 1], b = LIGHT[i], t = (e - a.at) / (b.at - a.at);
    return { color: new THREE.Color(a.sun).lerp(new THREE.Color(b.sun), t), power: mixN(a.power, b.power, t),
      horizon: mix3(a.horizon, b.horizon, t), zenith: mix3(a.zenith, b.zenith, t), ambient: mixN(a.ambient, b.ambient, t) };
  }
  const state = { hour: null, weather: 'fair' };
  let haze = 1;
  function set({ hour, weather } = {}) {
    if (hour != null) state.hour = clamp(+hour, 5, 19);
    if (weather && WEATHER[weather]) state.weather = weather;
    const w = WEATHER[state.weather], now = new Date();
    const day = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5);
    const v = sunVector(base.origin.lat, state.hour == null ? 9.5 : state.hour, day);
    const elevation = Math.asin(v[1]) / DEG, L = lightAt(elevation);
    sunDir.set(v[0], Math.max(v[1], 0.24), v[2]).normalize(); placeSun();   // a lower sun would leave the flat land black
    U.uSunXZ.value.set(clamp(-sunDir.x / sunDir.y, -4, 4), clamp(-sunDir.z / sunDir.y, -4, 4));
    const greyOf = (c) => { const l = (c[0] + c[1] + c[2]) / 3; return mix3(c, [l * 0.8, l * 0.84, l * 0.88].map((x) => x * (1 - 0.22 * w.rain)), w.grey); };
    const horizon = greyOf(L.horizon), zenith = greyOf(mix3(L.zenith, L.horizon, w.grey * 0.55));
    sun.color.copy(L.color); sun.intensity = L.power * w.sun;
    hemi.intensity = 0.95 * L.ambient * w.ambient; scene.environmentIntensity = 0.5 * L.ambient * w.ambient;
    skyU.uHorizon.value.fromArray(horizon); skyU.uZenith.value.fromArray(zenith); skyU.uGround.value.fromArray(mix3(horizon, [0.05, 0.12, 0.16], 0.7));
    scene.fog.color.setRGB(...horizon.map((c) => Math.min(1, c * 0.97)), THREE.SRGBColorSpace); scene.background.copy(scene.fog.color);
    haze = w.haze;
    skyU.uMelt.value = 1;   // the haze at the edge of a regional map meets the sky with no line
    U.uCover.value = w.cover; U.uCloudAlpha.value = w.cloudAlpha;
    const lit = clamp(0.25 + L.ambient, 0.3, 1) * (1 - 0.38 * w.grey);
    U.uCloudTint.value.setRGB(lit, lit, lit).lerp(L.color, elevation < 12 ? 0.35 * clamp(L.power / 2, 0.2, 1) : 0);
    if (w.rain && !rain) makeRain();
    if (rain) { rain.visible = w.rain > 0; rain.material.uniforms.uRain.value = w.rain; }
    bakeEnvironment();
    sun.shadow.needsUpdate = true;
    return { ...state };
  }
  if (base.sky) set({ hour: base.sky.hour, weather: base.sky.weather });

  return {
    U, patch, set, state, options: { hours: [5, 19], weather: Object.keys(WEATHER) },
    /* Draw the shadows again only when the sun moves. A ground that lifts its land calls this after each move. */
    still() { sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true; },
    redraw() { bakeEnvironment(); sun.shadow.needsUpdate = true; },
    reflect(mat, intensity) { reflectors.push(mat); mat.envMap = env.texture; mat.envMapIntensity = intensity; },
    update(time, dist, camera) {
      U.uTime.value = time;
      U.uCloud.value = clamp((dist - C.from) / (C.to - C.from), C.least || 0, 1);
      clouds.visible = U.uCloud.value > 0;
      scene.fog.near = dist * 0.9 * haze;
      scene.fog.far = (dist * 3.2 + 600) * haze;
      dome.position.copy(camera.position);
    },
  };
};
})();
