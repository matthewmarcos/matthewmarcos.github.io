/* Make the files of the hikes overlay (public/kapuluan/akyat/data/) from the research files in tools/kapuluan/hikes/.
     node tools/kapuluan/build_hikes.mjs                         read tools/kapuluan/hikes, write public/kapuluan
     node tools/kapuluan/build_hikes.mjs --from DIR --out DIR    for a preview with other data
   It checks each record first and stops at a fault: a wrong source number, a place outside the country, a gap in the ranks.
   It writes no fact of its own. See README.md, "Change the hikes". */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const root = fileURLToPath(new URL('../..', import.meta.url));
const arg = (name, other) => {
  const i = process.argv.indexOf('--' + name);
  return resolve(i > 0 ? process.argv[i + 1] : join(root, other));
};
const from = arg('from', 'tools/kapuluan/hikes');
const out = arg('out', 'public/kapuluan');
const site = join(root, 'public/kapuluan');
const read = (name) => JSON.parse(readFileSync(join(from, name), 'utf8'));
const globals = (file) => {
  const window = {};
  runInNewContext(readFileSync(join(site, file), 'utf8'), { window });
  return window;
};

/* ---- the regions, with the names that people use for them ---- */
const REGIONS = [
  ['ilocos', 'Ilocos Region', 'luzon', /ilocos|region i$|region 1$/i, 'Region 1'],
  ['cagayan', 'Cagayan Valley', 'luzon', /cagayan valley|region ii$|region 2$/i, 'Region 2'],
  ['central-luzon', 'Central Luzon', 'luzon', /central luzon|region iii$|region 3$/i, 'Region 3'],
  ['calabarzon', 'Calabarzon', 'luzon', /calabarzon|iv-?a/i, 'Region 4A Southern Tagalog'],
  ['mimaropa', 'Mimaropa', 'luzon', /mimaropa|iv-?b/i, 'Region 4B Southern Tagalog'],
  ['bicol', 'Bicol Region', 'luzon', /bicol|region v$|region 5$/i, 'Region 5'],
  [
    'ncr',
    'Metro Manila',
    'luzon',
    /metro manila|national capital|ncr/i,
    'NCR National Capital Region',
  ],
  ['car', 'Cordillera', 'luzon', /cordillera|\bcar\b/i, 'CAR Cordillera Administrative Region'],
  ['nir', 'Negros Island Region', 'visayas', /negros island|\bnir\b/i, 'NIR'],
  ['western-visayas', 'Western Visayas', 'visayas', /western visayas|region vi$/i, 'Region 6'],
  ['central-visayas', 'Central Visayas', 'visayas', /central visayas|region vii$/i, 'Region 7'],
  ['eastern-visayas', 'Eastern Visayas', 'visayas', /eastern visayas|region viii$/i, 'Region 8'],
  ['zamboanga', 'Zamboanga Peninsula', 'mindanao', /zamboanga/i, 'Region 9'],
  ['northern-mindanao', 'Northern Mindanao', 'mindanao', /northern mindanao/i, 'Region 10'],
  ['davao', 'Davao Region', 'mindanao', /davao/i, 'Region 11'],
  ['soccsksargen', 'Soccsksargen', 'mindanao', /soccsksargen/i, 'Region 12'],
  ['caraga', 'Caraga', 'mindanao', /caraga/i, 'Region 13'],
  ['barmm', 'Bangsamoro', 'mindanao', /bangsamoro|barmm/i, 'BARMM ARMM'],
];
const STATES = ['open', 'limited', 'unclear', 'closed'];
const plain = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const core = (s) =>
  plain(s)
    .replace(/\b(mount|mt|mountain)\b\.?/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const faults = [];
const fault = (id, text) => faults.push(`${id}: ${text}`);

/* ---- checks ---- */
function check(r, i) {
  const id = r.id || `record ${i}`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.id || '') || r.id === 'guide')
    fault(id, 'the id is not lower case words with hyphens');
  for (const k of ['name', 'summary', 'about'])
    if (!r[k] || !String(r[k]).trim()) fault(id, `no ${k}`);
  if (!(r.lat > 4.5 && r.lat < 21.2 && r.lon > 116.9 && r.lon < 126.7))
    fault(id, `the place ${r.lat}, ${r.lon} is outside the map`);
  if (!REGIONS.some(([, , , re]) => re.test(r.region || '')))
    fault(id, `unknown region "${r.region}"`);
  if (!STATES.includes(r.status?.state)) fault(id, `unknown status "${r.status?.state}"`);
  const n = r.difficulty?.pinoyMountaineer;
  if (n != null && !(Number.isInteger(n) && n >= 1 && n <= 9))
    fault(id, `the rating ${JSON.stringify(n)} is not a whole number from 1 to 9`);
  const { min, max } = r.days || {};
  if (
    min != null &&
    !(Number.isInteger(min) && Number.isInteger(max) && min >= 1 && max >= min && max <= 30)
  )
    fault(id, `the days ${min} to ${max} are wrong`);
  if (!Array.isArray(r.sources) || !r.sources.length) fault(id, 'no sources');
  for (const [k, s] of (r.sources || []).entries())
    if (!s.title || !/^https?:\/\/[^\s"<>]+$/.test(s.url || ''))
      fault(id, `source ${k} has no title or no web address`);
  for (const o of r.organizers || [])
    if (o.url && !/^https?:\/\/[^\s"<>]+$/.test(o.url))
      fault(id, `organizer ${o.name} has a wrong address`);
  const cited = [
    r.status,
    r.contact,
    ...(r.rules || []),
    ...(r.fees || []),
    ...(r.organizers || []),
    ...(r.warnings || []),
  ];
  for (const c of cited)
    if (c && c.source != null && !(r.sources || [])[c.source])
      fault(id, `source ${c.source} does not exist`);
}

const { hikes, organizers, apps, ranking } = Object.fromEntries(
  ['hikes', 'organizers', 'apps', 'ranking'].map((n) => [n, read(n + '.json')]),
);
const records = (Array.isArray(hikes) ? hikes : hikes.hikes)
  .slice()
  .sort((a, b) => a.rank - b.rank);
records.forEach(check);
records.forEach((r, i) => {
  if (r.rank !== i + 1) fault(r.id, `has rank ${r.rank}, but ${i + 1} comes here`);
});
for (const key of ['id', 'name']) {
  const seen = new Set();
  for (const r of records)
    seen.has(r[key]) ? fault(r.id, `the ${key} is there two times`) : seen.add(r[key]);
}

/* ---- links to what Kapuluan has already: photos, and trails with a line on a regional map ---- */
const photos = globals('engine/data/photos.js').PH_PHOTOS;
const photoOf = new Map(
  Object.keys(photos)
    .filter((k) => /mount|volcano|kanlaon/i.test(k))
    .map((k) => [core(k), k]),
);
photoOf.set('mayon', 'Mayon');
const trails = globals('landas/data/landas.js').TOPIC_DATA;
const km = (a, b) =>
  Math.hypot((a.lat - b.lat) * 111.2, (a.lon - b.lon) * 111.2 * Math.cos((a.lat * Math.PI) / 180));
const trailOf = (r) => {
  const t = trails.find(
    (x) =>
      km(x, r) < 6 &&
      core(x.name)
        .split(' and ')
        .some((n) => [r.name, ...(r.aka || [])].some((m) => core(m) === n)),
  );
  return t && { to: `#rizal/landas/${t.id}`, base: 'Rizal' };
};

const drop = (o) =>
  Object.fromEntries(
    Object.entries(o).filter(([, v]) => v != null && v !== '' && !(Array.isArray(v) && !v.length)),
  );
const list = (v) => (v || []).filter(Boolean);
const text = (rows) => list(rows).filter((x) => x.text);

const short = records.map((r) => {
  const [regionId, region, island, , regionAlso] =
    REGIONS.find(([, , , re]) => re.test(r.region)) || [];
  const wiki = [r.name, ...list(r.aka)].map((n) => photoOf.get(core(n))).find((k) => photos[k]);
  const rating = r.difficulty?.pinoyMountaineer ?? null;
  return {
    id: r.id,
    rank: r.rank,
    name: r.name,
    aka: list(r.aka),
    island,
    region,
    regionId,
    regionAlso,
    provinces: list(r.provinces),
    towns: list(r.towns),
    lon: r.lon,
    lat: r.lat,
    elev: r.elevation_m || null,
    hook: r.summary,
    days: r.days?.min ? [r.days.min, r.days.max] : null,
    rating,
    status: r.status?.state,
    category: rating == null ? 'none' : rating < 4 ? 'low' : rating < 7 ? 'mid' : 'high',
    ...(wiki && { wiki }),
    ...(trailOf(r) && { trail: trailOf(r) }),
  };
});

/* an organizer that the organizer list saw on this hike, and that the record does not name yet */
const orgRows = list(organizers.organizers);
function runners(r, sources) {
  const have = list(r.organizers),
    names = new Set(have.map((o) => core(o.name)));
  const more = orgRows
    .filter((o) => list(o.hikesSeen).includes(r.id) && !names.has(core(o.name)))
    .map((o) => {
      const s = organizers.sources[list(o.sources)[0]];
      let source = s ? sources.findIndex((x) => x.url === s.url) : null;
      if (source === -1) source = sources.push(s) - 1;
      return {
        name: o.name,
        url: o.url,
        text: o.kind ? o.kind[0].toUpperCase() + o.kind.slice(1) + '.' : '',
        source,
      };
    });
  return [...have, ...more];
}
const long = (r) => {
  const sources = r.sources.map((s) =>
    drop({ title: s.title, url: s.url, publisher: s.publisher, date: s.date, read: s.read }),
  );
  const orgs = runners(r, sources);
  return drop({
    about: r.about,
    days: drop({ text: r.days?.text }),
    difficulty: drop({ text: r.difficulty?.text, class: r.difficulty?.class }),
    length_km: r.length_km,
    climb_m: r.climb_m,
    hours: r.hours,
    bestMonths: r.bestMonths,
    status: { text: r.status.text, asOf: isDate(r.status.asOf), source: r.status.source },
    warnings: text(r.warnings),
    rules: text(r.rules),
    fees: text(r.fees).map((f) => ({ ...f, asOf: isDate(f.asOf) })),
    organizers: orgs,
    contact: r.contact?.office ? r.contact : null,
    trails: list(r.trails).filter((t) => t.name),
    getThere: r.getThere,
    why: r.rankReason ?? r.why,
    unknown: list(r.unknown),
    sources: sources.map((s) => drop({ ...s, date: isDate(s.date), read: isDate(s.read) })),
  });
};
/* a date is "2026", "2026-12" or "2026-12-29". Other text is not a date and is left out. */
function isDate(v) {
  return /^\d{4}(-\d{2}(-\d{2})?)?$/.test(v || '') ? v : null;
}

/* ---- the guide: how the list is made, who runs climbs, and apps ---- */
function guide() {
  const sources = [];
  const add = (all, i) => {
    const s = all?.[i];
    if (!s) return null;
    const at = sources.findIndex((x) => x.url === s.url);
    return at >= 0
      ? at
      : sources.push(
          drop({
            title: s.title,
            url: s.url,
            publisher: s.publisher,
            date: isDate(s.date),
            read: isDate(s.read),
          }),
        ) - 1;
  };
  const refs = (all, ids) =>
    []
      .concat(ids ?? [])
      .map((i) => add(all, i))
      .filter((i) => i != null);
  const line = (label, value, ids) =>
    value
      ? { ...(label && { label }), text: value, ...(ids && ids.length && { sources: ids }) }
      : null;
  const month = (v) =>
    isDate(v)
      ? ` (${new Intl.DateTimeFormat('en', { year: 'numeric', month: v.length > 4 ? 'long' : undefined, timeZone: 'UTC' }).format(new Date(v))})`
      : '';
  const ids = new Set(records.map((r) => r.id));
  const how = organizers.howToCheck;
  return {
    sections: list([
      ...rankingSections(add),
      {
        title: 'The difficulty rating',
        text: 'The number is the difficulty that Pinoy Mountaineer gives, from 1 (easy) to 9 (very hard). The colours on the map show it in three groups: 1 to 3, 4 to 6, and 7 to 9.\n\nIf we found no published rating, the list says "No rating". We do not give a number of our own.',
      },
      {
        title: 'Who runs climbs',
        text: organizers.about,
        cards: orgRows.map((o) => ({
          name: o.name,
          url: o.url,
          lines: list([
            line('', o.text, refs(organizers.sources, o.sources)),
            line('Area', o.area),
            line('Kind', o.kind),
            line('Accreditation', o.accreditation),
            ...list(o.prices).map((p) =>
              line('Price', p.text + month(p.asOf), refs(organizers.sources, p.source)),
            ),
          ]),
          hikes: list(o.hikesSeen).filter((id) => ids.has(id)),
        })),
      },
      how && {
        title: how.title,
        text: how.intro,
        list: text(how.steps).map((s) => ({
          text: s.text,
          source: add(organizers.sources, s.source),
        })),
      },
      list(organizers.clubs).length && {
        title: 'Clubs that teach',
        text: 'This list comes from an old page. Ask each club what it does now.',
        cards: organizers.clubs.map((c) => ({
          name: c.name,
          lines: list([
            line('', c.text + month(c.asOf), refs(organizers.sources, c.source)),
            line('Area', c.area),
          ]),
        })),
      },
      {
        title: 'Hiking apps',
        text: list([apps.about, apps.warning]).join('\n\n'),
        cards: list(apps.apps).map((a) => ({
          name: a.name,
          url: a.url,
          lines: list([
            line('', a.text, refs(apps.sources, a.sources)),
            line('In the Philippines', a.philippines),
            line('Maps without a signal', a.offlineMaps),
            line('Price', a.price && a.price + month(a.asOf)),
            line('Note', a.note),
          ]),
        })),
      },
      list(organizers.unknown).length && {
        title: 'What we did not check',
        list: organizers.unknown.map((t) => ({ text: t, source: null })),
      },
    ]),
    sources,
  };
}
function rankingSections(add) {
  const r = ranking;
  return list([
    {
      title: 'How the ranking works',
      text: [].concat(r.rule ?? r.about ?? []).join('\n\n'),
      list: text(r.steps || r.parts).map((s) => ({
        text: s.text,
        source: add(r.sources, s.source),
      })),
    },
  ]);
}

if (faults.length) {
  console.error(`${faults.length} faults:\n` + faults.join('\n'));
  process.exit(1);
}

const F = readBands();
function readBands() {
  const window = {};
  for (const f of ['engine/kit.js', 'engine/modes/hikes-find.js'])
    runInNewContext(readFileSync(join(site, f), 'utf8'), { window });
  return window.Kapuluan.hikeFinder.BANDS;
}
const HEAD = 'Made by tools/kapuluan/build_hikes.mjs from tools/kapuluan/hikes/. Do not edit.';
const data = join(out, 'akyat/data'),
  pages = join(data, 'hikes');
mkdirSync(pages, { recursive: true });
const topic = {
  title: 'Akyat',
  itemNoun: 'hike',
  itemNounPlural: 'hikes',
  tags: [],
  sections: [],
  categories: F.map(({ id, label, short, color }) => ({ id, label, short, color })),
};
const withSource = short.map((h, i) => ({ ...h, sources: [{ url: records[i].sources[0].url }] }));
writeFileSync(
  join(data, 'akyat.js'),
  `// The ranked list of hikes. ${HEAD}\nwindow.TOPIC = ${JSON.stringify(topic)};\nwindow.TOPIC_DATA = [\n${withSource.map((h) => JSON.stringify(h)).join(',\n')}\n];\n`,
);
for (const f of existsSync(pages) ? readdirSync(pages) : []) rmSync(join(pages, f));
for (const r of records)
  writeFileSync(
    join(pages, r.id + '.js'),
    `// ${HEAD}\nKapuluan.hike(${JSON.stringify(r.id)}, ${JSON.stringify(long(r), null, 1)});\n`,
  );
writeFileSync(
  join(data, 'guide.js'),
  `// ${HEAD}\nKapuluan.hikeGuide = ${JSON.stringify(guide(), null, 1)};\n`,
);
const count = (k) => short.filter((h) => h[k]).length;
console.log(
  `${records.length} hikes. ${count('wiki')} have a photo, ${count('trail')} have a trail line, ${short.filter((h) => h.rating == null).length} have no rating.`,
);
