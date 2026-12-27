/* Checks the quiz bank against the topic data and the photo credits.  node public/kapuluan/quiz/check.cjs
   No dependencies. Exits 1 and lists what is wrong. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
/* The topic data files share the TOPIC and TOPIC_DATA globals, so each one gets a window of its own. */
function load(file) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), ctx, { filename: file });
  return ctx.window;
}
const PHOTOS = load('engine/data/photos.js').PH_PHOTOS;
const FOOD = load('lasa/data/food.js').PH_FOOD;
const POINTS = {
  bundok: load('bundok/data/bundok.js').TOPIC_DATA,
  katutubo: load('katutubo/data/katutubo.js').TOPIC_DATA,
  likha: load('likha/data/likha.js').TOPIC_DATA,
};
const BANK = load('quiz/data/questions.js').KQ_QUESTIONS;

const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
const norm = (s) => String(s).trim().toLowerCase();
const fails = [];
const counts = { lasa: 0, bundok: 0, katutubo: 0, likha: 0 };
const asked = new Set();

BANK.forEach((q, i) => {
  const bad = (msg) => fails.push(`#${i} [${q.topic}/${q.item}] ${msg}`);
  if (!(q.topic in counts)) return bad('unknown topic');
  counts[q.topic]++;
  if (!['mc', 'not', 'tf', 'pic'].includes(q.kind)) bad('unknown kind');
  if (!q.q || !q.why) bad('needs q and why');
  if (asked.has(q.q + q.item)) bad('asked twice');
  asked.add(q.q + q.item);

  const list = q.topic === 'lasa' ? FOOD[q.region] && FOOD[q.region].dishes : POINTS[q.topic];
  const item = list && list.find((d) => d.id === q.item);
  if (!item) return bad('item id is not in the data');
  if (q.name !== item.name) bad(`name differs from the data: "${item.name}"`);
  if (!q.evidence || !strings(item).some((s) => s.includes(q.evidence))) bad('evidence is not in the item');

  if (typeof q.right !== 'string' || !q.right.trim() || !Array.isArray(q.wrong) || !q.wrong.length) {
    return bad('needs exactly one right answer (a string) and a list of wrong ones');
  }
  const options = [q.right, ...q.wrong].map(norm);
  if (new Set(options).size !== options.length) bad('options repeat');
  if (q.kind === 'tf' ? options.slice().sort().join() !== 'false,true' : options.length !== 4) bad('wrong number of options');

  if (q.kind === 'pic' && !(q.photo && q.show === 'before' && q.clue)) bad('a picture question needs photo, show: "before" and a clue');
  if (q.clue && norm(q.clue).includes(norm(q.right))) bad('the clue gives the answer away');
  if (q.photo) {
    const p = PHOTOS[q.photo];
    if (!p) return bad('photo key has no entry in PH_PHOTOS');
    if (q.photo !== item.wiki) bad("photo key is not the item's wiki title");
    if (!['before', 'after'].includes(q.show)) bad('show must be "before" or "after"');
    /* Before the answer the author is on screen, and for a plain question so is the file page link.
       (A picture question holds that link back and hides the file name.) */
    if (q.show === 'before' && q.kind !== 'tf') {
      const seen = norm(q.kind === 'pic' ? p.by : `${p.by} ${p.file}`);
      if (seen.includes(norm(q.right))) bad('the photo credit or file name gives the answer away');
    }
  }
});
for (const [topic, n] of Object.entries(counts)) if (n < 15) fails.push(`${topic}: only ${n} questions, needs 15`);
if (BANK.length < 60) fails.push(`only ${BANK.length} questions, needs 60`);

console.log(`${BANK.length} questions:`, counts);
if (fails.length) {
  console.error(fails.join('\n'));
  process.exit(1);
}
console.log('All checks passed.');
