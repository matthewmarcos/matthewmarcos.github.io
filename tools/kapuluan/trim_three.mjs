/* Makes engine/vendor/three.js smaller: it keeps only what Kapuluan uses. build_three.mjs makes the full file; run this after it.
     mkdir /tmp/trim && npm install --prefix /tmp/trim terser@5 acorn@8
     node tools/kapuluan/trim_three.mjs /tmp/trim
   Three steps:
   1. Keep only the names that the engine uses (THREE.Something).
   2. Take out the parts of the shaders that are behind a switch that Kapuluan never turns on, such as bump maps.
   3. Take out each class and function that nothing uses any more.
   After an update of Three.js, or when the engine uses a new part of it, make the file again and look at all maps in a browser. */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const need = createRequire(join(resolve(process.argv[2] ?? '.'), 'node_modules', 'x.js'));
const { minify } = need('terser');
const { parse } = need('acorn');
const site = fileURLToPath(new URL('../../public/kapuluan/', import.meta.url));
const file = join(site, 'engine/vendor/three.js');
const full = readFileSync(file, 'utf8');
const banner = full.match(/^\/\*[^]*?\*\/\n/)?.[0];
if (!banner || /trim_three/.test(banner)) throw new Error('Run build_three.mjs first.');

const small = async (code, compress, mangle) =>
  (await minify(code, { ecma: 2020, compress, mangle, format: { comments: false } })).code;
const tree = (code) => parse(code, { ecmaVersion: 'latest' });
/* Call `see(node, parent, key)` for each node. It returns true to stay out of the node. */
function walk(node, see, parent, key) {
  if (!node || typeof node.type !== 'string' || see(node, parent, key)) return;
  for (const k in node)
    for (const child of Array.isArray(node[k]) ? node[k] : [node[k]])
      if (child && typeof child === 'object') walk(child, see, node, k);
}

/* ---- 1. the names that the engine uses ---- */
const used = new Set();
for (const f of readdirSync(site, { recursive: true }))
  if (f.endsWith('.js') && !/vendor|data|bases/.test(f))
    for (const m of readFileSync(join(site, f), 'utf8').matchAll(/THREE\.(\w+)/g)) used.add(m[1]);
const list = full.match(/[\w$]+\(([\w$]+),\{((?:[\w$]+:\(\)=>[\w$]+,?)+)\}\);/);
const names = new Map([...list[2].matchAll(/([\w$]+):\(\)=>([\w$]+)/g)].map((m) => [m[1], m[2]]));
const missing = [...used].filter((n) => !names.has(n));
if (missing.length) throw new Error(`Three.js has no ${missing.join(', ')}`);
const exports = [...used]
  .sort()
  .map((n) => `${n}:${names.get(n)}`)
  .join(',');
let code = full
  .replace(list[0], '')
  .replace(
    new RegExp(`return [\\w$]+\\(${list[1].replace(/\$/g, '\\$')}\\);`),
    () => `return{${exports}};`,
  );
code = await small(code, { passes: 4, pure_getters: true, keep_fargs: false }, true);

/* ---- 2. shaders ---- */
const OFF = new Set(
  `USE_TRANSMISSION USE_IRIDESCENCE USE_CLEARCOAT USE_SHEEN USE_ANISOTROPY USE_DISPERSION USE_RETROREFLECTION
  USE_ALPHAHASH USE_ALPHATEST USE_BATCHING USE_BATCHING_COLOR USE_MORPHTARGETS USE_MORPHNORMALS USE_MORPHCOLORS
  USE_SKINNING USE_DISPLACEMENTMAP USE_BUMPMAP USE_ALPHAMAP USE_AOMAP USE_LIGHTMAP USE_LOGARITHMIC_DEPTH_BUFFER
  USE_NORMALMAP USE_NORMALMAP_TANGENTSPACE USE_NORMALMAP_OBJECTSPACE USE_ROUGHNESSMAP USE_METALNESSMAP
  USE_EMISSIVEMAP USE_SPECULARMAP USE_SPECULAR USE_SPECULAR_COLORMAP USE_SPECULAR_INTENSITYMAP USE_IOR
  USE_CLEARCOATMAP USE_CLEARCOAT_NORMALMAP USE_CLEARCOAT_ROUGHNESSMAP USE_IRIDESCENCEMAP
  USE_IRIDESCENCE_THICKNESSMAP USE_SHEEN_COLORMAP USE_SHEEN_ROUGHNESSMAP USE_TRANSMISSIONMAP USE_THICKNESSMAP
  USE_ANISOTROPYMAP USE_TANGENT PHYSICAL TOON USE_POINTS_UV USE_MATCAP USE_LIGHT_PROBES USE_LIGHT_PROBES_GRID`.split(
    /\s+/,
  ),
);
/* the materials that Kapuluan does not have */
const NO_SHADER =
  /^(meshlambert|meshmatcap|meshnormal|meshphong|meshtoon|points|shadow|sprite|linedashed|distance|background|backgroundCube|equirect)_(vert|frag)$/;
function parts(text, operator) {
  const out = [''];
  for (let i = 0, deep = 0; i < text.length; i++) {
    if (text[i] === '(') deep++;
    if (text[i] === ')') deep--;
    if (!deep && text.startsWith(operator, i)) {
      out.push('');
      i++;
    } else out[out.length - 1] += text[i];
  }
  return out;
}
/* true when the condition can never be true */
function never(text) {
  const t = text.trim();
  const or = parts(t, '||');
  if (or.length > 1) return or.every(never);
  const and = parts(t, '&&');
  if (and.length > 1) return and.some(never);
  const name = t.match(/^defined\s*\(?\s*(\w+)\s*\)?$/);
  if (name) return OFF.has(name[1]);
  if (t[0] === '(' && t.endsWith(')')) return never(t.slice(1, -1));
  return /^NUM_(POINT|SPOT|RECT_AREA|LIGHT_PROBES)\w*\s*>\s*0$/.test(t);
}
const always = (text) => OFF.has(text.trim().match(/^!\s*defined\s*\(?\s*(\w+)\s*\)?$/)?.[1]);
/* Take out the branches of #if that never run. */
function strip(text) {
  const out = [];
  const open = []; // for each #if: `on` says that the lines here stay, `gone` that no branch so far can run, `sure` that one always runs
  const on = (deep = open.length) => open.slice(0, deep).every((s) => s.on);
  for (const line of text.split('\n').map((l) => l.trim())) {
    const start = line.match(/^#\s*(ifdef|ifndef|if)\b\s*(.*)$/);
    const other = line.match(/^#\s*(elif|else)\b\s*(.*)$/);
    const s = open.at(-1);
    if (start) {
      const [, kind, rest] = start;
      const test = {
        ifdef: `defined(${rest.trim()})`,
        ifndef: `! defined(${rest.trim()})`,
        if: rest,
      };
      const gone = never(test[kind]);
      const sure = always(test[kind]);
      if (!gone && !sure && on()) out.push(line);
      open.push({ gone, sure, on: !gone });
    } else if (other) {
      const up = on(open.length - 1);
      const last = other[1] === 'else';
      if (s.sure) s.on = false;
      else {
        const gone = !last && never(other[2]);
        s.on = !gone;
        if (s.gone && last) s.sure = true;
        else if (!gone && up) out.push(s.gone ? `#if ${other[2]}` : line);
        if (s.gone) s.gone = gone;
      }
    } else if (/^#\s*endif\b/.test(line)) {
      open.pop();
      if (!s.gone && !s.sure && on()) out.push(line);
    } else if (on()) out.push(line);
  }
  if (open.length) throw new Error('An #if in a shader has no #endif');
  return out.join('\n');
}
const tidy = (text) =>
  text
    .replace(/\/\/[^\n]*/g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => (l[0] === '#' ? l : l.replace(/\s*([=+\-*/,;(){}<>?:&|])\s*/g, '$1')))
    .join('\n')
    .replace(/([;{}])\n(?!#)/g, '$1');
const changes = [];
walk(tree(code), (n) => {
  const v = n.type === 'Property' && n.value;
  const text =
    v &&
    (v.type === 'Literal'
      ? v.value
      : v.type === 'TemplateLiteral' && v.quasis.length === 1 && v.quasis[0].value.cooked);
  if (
    typeof text !== 'string' ||
    v.end - v.start <= 60 ||
    !/[;#{]/.test(text) ||
    !text.includes('\n')
  )
    return false;
  const key = n.key.name ?? n.key.value;
  const chunk =
    /_(vertex|fragment|vert|frag|begin|maps|end)$/.test(key) || /^(common|packing)$/.test(key);
  const plain = text.replace(/\/\*[^]*?\*\//g, '');
  changes.push([v, chunk && NO_SHADER.test(key) ? '' : tidy(chunk ? strip(plain) : plain)]);
  return true;
});
for (const [v, text] of changes.reverse())
  code = code.slice(0, v.start) + JSON.stringify(text) + code.slice(v.end);

/* ---- 3. what nothing uses any more ---- */
code = await small(code, { passes: 3, pure_getters: true }, true);
code = await small(code, false, false);
code = await small(code, { defaults: false, sequences: false, join_vars: false }, false); // each name in a statement of its own
let main;
walk(tree(code), (n) => {
  if (!main && n.type === 'CallExpression' && /Function/.test(n.callee.type))
    main = n.callee.body.body;
  return Boolean(main);
});
const source = (n) => code.slice(n.start, n.end);
function namesIn(node) {
  const out = new Set();
  walk(node, (n, up, key) => {
    if (n.type !== 'Identifier') return false;
    const member = up?.type === 'MemberExpression' && key === 'property' && !up.computed;
    const label =
      /^(Property|MethodDefinition)$/.test(up?.type) &&
      key === 'key' &&
      !up.computed &&
      !up.shorthand;
    if (!member && !label) out.add(n.name);
    return true;
  });
  return out;
}
const VALUE =
  /^(ClassExpression|ArrowFunctionExpression|FunctionExpression|Literal|ObjectExpression|ArrayExpression|TemplateLiteral|UnaryExpression|BinaryExpression|SequenceExpression|CallExpression)$/;
const makes = (n) => n.type === 'NewExpression' && n.callee.type === 'Identifier';
/* an expression that does nothing when nobody reads it */
const idle = (n) =>
  n.type === 'SequenceExpression'
    ? n.expressions.every(idle)
    : /^(ClassExpression|Literal|Identifier|FunctionExpression|ArrowFunctionExpression|ObjectExpression|BinaryExpression)$/.test(
        n.type,
      ) ||
      makes(n) ||
      (n.type === 'CallExpression' && source(n.callee) === 'Object.freeze');
const owner = (n) =>
  n.type === 'MemberExpression' ? owner(n.object) : n.type === 'Identifier' ? n.name : null;
const units = [];
for (const s of main) {
  if (s.type === 'VariableDeclaration')
    for (const d of s.declarations)
      units.push({
        name: d.id.name,
        uses: namesIn(d.init),
        keep: Boolean(d.init) && !VALUE.test(d.init.type) && !makes(d.init),
        text: `${s.kind} ${source(d)};`,
      });
  else if (/Declaration$/.test(s.type))
    units.push({ name: s.id.name, uses: namesIn(s), keep: false, text: source(s) });
  else if (s.type === 'ExpressionStatement')
    for (const x of s.expression.type === 'SequenceExpression'
      ? s.expression.expressions
      : [s.expression]) {
      const of =
        x.type === 'AssignmentExpression'
          ? owner(x.left)
          : x.type === 'CallExpression' && x.callee.type === 'MemberExpression'
            ? owner(x.callee)
            : null;
      units.push({ name: null, uses: namesIn(x), keep: !idle(x), of, text: `(${source(x)});` });
    }
  else units.push({ name: null, uses: namesIn(s), keep: true, text: source(s) });
}
const byName = new Map(units.filter((u) => u.name).map((u) => [u.name, u]));
for (const u of units)
  if (u.keep && byName.has(u.of)) {
    u.keep = false; // it only changes a class or an object, so it is needed only with that one
    (byName.get(u.of).also ??= []).push(u);
  }
const live = new Set(units.filter((u) => u.keep));
for (const u of live)
  for (const v of [...(u.also ?? []), ...[...u.uses].map((n) => byName.get(n))]) if (v) live.add(v);
code = `var THREE=(()=>{${units
  .filter((u) => live.has(u))
  .map((u) => u.text)
  .join('\n')}})();`;
code = await small(code, { passes: 3, pure_getters: true }, true);

writeFileSync(
  file,
  banner.replace('build_three.mjs', 'build_three.mjs and trim_three.mjs') + code + '\n',
);
const kb = (t) => `${Math.round(gzipSync(t, { level: 9 }).length / 1024)} KB`;
console.log(`three.js: ${kb(full)} before, ${kb(code)} now (gzip)`);
