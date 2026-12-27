/* Kapuluan quiz: pick a topic, ten questions, a result. Questions are in data/questions.js (window.KQ_QUESTIONS),
   photo credits in ../engine/data/photos.js (window.PH_PHOTOS). No photo shows without its credit. */
(function () {
'use strict';

const ROUND = 10;
const BANK = window.KQ_QUESTIONS;
const PHOTOS = window.PH_PHOTOS;

/* `map` is the topic's hash on the map page. The map has no link to a single item, so we name the item instead. */
const TOPICS = [
  { id: 'mixed', title: 'Mixed', sub: 'A bit of everything', cover: 'Chocolate Hills' },
  { id: 'lasa', title: 'Lasa', sub: 'Food', cover: 'Sisig', map: 'Food' },
  { id: 'bundok', title: 'Bundok', sub: 'Mountains', cover: 'Mayon', map: 'Mountains' },
  { id: 'katutubo', title: 'Katutubo', sub: 'Peoples', cover: 'Ifugao people', map: 'Peoples' },
  { id: 'likha', title: 'Likha', sub: 'Engineering', cover: 'Paoay Church', map: 'Engineering' },
];
const byTopic = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

/* Results, best band first: [lowest score, title, text]. Titles are food, mountains and works, or neutral. */
const RESULTS = {
  mixed: [
    [9, 'The Whole Archipelago', 'Food, peaks, peoples, works: you have been paying attention from Batanes to Tawi-Tawi.'],
    [7, 'Seasoned Island Hopper', 'You know your way around. A few islands still have surprises for you.'],
    [4, 'On the Ferry', 'You are well under way. The map will fill in the rest of the crossing.'],
    [0, 'Still on the Pier', 'Every trip starts somewhere. Open the map, wander a bit and come back.'],
  ],
  lasa: [
    [9, 'Sizzling Sisig', 'Loud, confident and hard to beat. You clearly read the menu to the end.'],
    [7, 'Slow-Cooked Bulalo', 'Rich and deep. A little more simmering and you have it all.'],
    [4, 'Warm Strawberry Taho', 'Sweet start. There is plenty more on the table to try.'],
    [0, 'Plain Rice, Full of Potential', 'Ready for any ulam. The food map is a good place to get one.'],
  ],
  bundok: [
    [9, 'Summit of Apo', 'Top of the country. There is not much higher to go.'],
    [7, 'Sea of Clouds', 'A Pulag-worthy view. The last ridge is within reach.'],
    [4, 'Halfway Up the Trail', 'Good legs. Take a breather and push on.'],
    [0, 'At the Jump-Off Point', 'Boots on, trail ahead. The mountain map shows the way.'],
  ],
  katutubo: [
    [9, 'Deeply Well Read', 'You know these names, places and traditions closely.'],
    [7, 'Attentive Reader', 'A strong round, with a little more still to learn.'],
    [4, 'Good Beginning', 'You know some of this. Each people’s page on the map says much more.'],
    [0, 'Much to Discover', 'A fine reason to open the map and read about each people.'],
  ],
  likha: [
    [9, 'Solid as Paoay’s Buttresses', 'Nothing shakes you. That is a finished piece of work.'],
    [7, 'San Juanico Span', 'You bridge nearly every gap.'],
    [4, 'Under Construction', 'The foundations are in. Keep building.'],
    [0, 'Breaking Ground', 'Every great work starts with a first stone. The engineering map has plenty.'],
  ],
};

const app = document.getElementById('app');
const live = document.getElementById('live');
let topic = null, round = [], at = 0, score = 0, missed = [], blobUrl = null;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* ---------------- best scores ---------------- */
const bestKey = (id) => 'kapuluan-quiz-best-' + id;
function best(id) {
  try { const v = localStorage.getItem(bestKey(id)); return v == null ? null : Number(v); } catch (e) { return null; }
}
function saveBest(id, n) {
  try { localStorage.setItem(bestKey(id), String(n)); } catch (e) {}
}

/* ---------------- photos and their credits ---------------- */
const link = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
/* The file page's address holds the file name, which can name the answer: `hide` leaves that link out. */
function creditHTML(p, hide) {
  const by = hide ? esc(p.by) : link(p.page, p.by);
  return `Photo: ${by}, ${p.licenseUrl ? link(p.licenseUrl, p.license) : esc(p.license)}, via Wikimedia Commons`;
}
/* `hide` also loads through a blob, so the file name is not on the element. A photo that fails leaves no broken picture. */
function loadPhoto(box, p, size, alt, hide, onFail) {
  const img = new Image();
  img.alt = alt; img.decoding = 'async'; img.draggable = false;
  img.onload = () => { box.appendChild(img); requestAnimationFrame(() => img.classList.add('in')); };
  img.onerror = () => { if (onFail) onFail(); };
  if (!hide) { img.src = p[size]; return; }
  fetch(p[size])
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
    .then((b) => {
      if (!box.isConnected) return;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      img.src = blobUrl = URL.createObjectURL(b);
    })
    .catch(() => { img.src = p[size]; });
}

/* ---------------- screens ---------------- */
function show(html, cls) {
  app.className = cls || '';
  app.innerHTML = html;
  scrollTo(0, 0);
}
function focusHeading() {
  const h = app.querySelector('[data-focus]');
  if (h) h.focus({ preventScroll: true });
}

function start(moveFocus) {
  live.textContent = '';
  show(`
    <div class="hero">
      <h1 data-focus tabindex="-1">How well do you know the Philippines?</h1>
      <p>Pick a quiz. ${ROUND} questions, all from the Kapuluan map.</p>
    </div>
    <ul class="topics">${TOPICS.map((t) => {
      const p = PHOTOS[t.cover], b = best(t.id);
      return `<li class="t-${t.id}">
        <button type="button" class="topic" data-topic="${t.id}">
          <span class="ph" aria-hidden="true"></span>
          <span class="txt"><b>${t.title}</b><span class="sub">${t.sub}</span>${b == null ? '' : `<span class="best">Best: ${b}/${ROUND}</span>`}</span>
        </button>
        ${p ? `<p class="credit">${creditHTML(p)}</p>` : ''}
      </li>`;
    }).join('')}</ul>`);
  app.querySelectorAll('.topic').forEach((btn) => {
    const t = byTopic[btn.dataset.topic], p = PHOTOS[t.cover];
    if (p) loadPhoto(btn.querySelector('.ph'), p, t.id === 'mixed' ? 'big' : 'small', '', false, () => {
      btn.parentElement.querySelector('.credit').hidden = true;
    });
    btn.onclick = () => play(t.id);
  });
  if (moveFocus) focusHeading();
}

/* Ten at random. No item twice in a round, and no two questions from one `group`. Mixed takes from all four topics. */
function draw(id) {
  const used = new Set(), out = [];
  const take = (list, n) => {
    for (const q of shuffle(list)) {
      if (!n) break;
      const keys = [q.topic + ':' + q.item, q.group].filter(Boolean);
      if (out.includes(q) || keys.some((k) => used.has(k))) continue;
      keys.forEach((k) => used.add(k));
      out.push(q); n--;
    }
  };
  if (id === 'mixed') {
    const quota = shuffle([3, 3, 2, 2]);
    TOPICS.slice(1).forEach((t, i) => take(BANK.filter((q) => q.topic === t.id), quota[i]));
  } else take(BANK.filter((q) => q.topic === id), ROUND);
  return shuffle(out);
}

function play(id) {
  topic = byTopic[id]; round = draw(id); at = 0; score = 0; missed = [];
  question();
}

/* True or False keeps its order; everything else is shuffled. */
const optionsOf = (q) => (q.kind === 'tf' ? ['True', 'False'] : shuffle([q.right, ...q.wrong]));
const mapLink = (q) => {
  const t = byTopic[q.topic];
  return `<a class="maplink" href="../index.html#${t.id}" target="_blank" rel="noopener">Find ${esc(q.name)} on the ${t.map} map<span class="sr"> (opens in a new tab)</span> &nearr;</a>`;
};

function question() {
  const q = round[at], t = byTopic[q.topic];
  const p = q.photo ? PHOTOS[q.photo] : null;
  const before = p && q.show === 'before';
  const hide = q.kind === 'pic';
  const options = optionsOf(q);
  live.textContent = '';
  show(`
    <div class="status"><span>Question ${at + 1} of ${round.length}</span><span>Score ${score}</span><button type="button" class="quit">Change topic</button></div>
    <div class="progress" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="${round.length}" aria-valuenow="${at}"><i style="width:${(at / round.length) * 100}%"></i></div>
    <div class="panel">
      <figure ${before ? '' : 'hidden'}><div class="ph"></div><figcaption class="credit">${before ? creditHTML(p, hide) : ''}</figcaption></figure>
      <span class="chip">${t.title} &middot; ${t.sub}</span>
      <h2 data-focus tabindex="-1">${esc(q.q)}</h2>
      <div class="options${q.kind === 'tf' || options.some((o) => o.length > 34) ? '' : ' four'}" role="group" aria-label="Answers">${options.map((o, i) =>
        `<button type="button" class="opt" data-i="${i}"><span class="mark" aria-hidden="true">${i + 1}</span><span class="label">${esc(o)}</span><span class="tagline"></span></button>`).join('')}</div>
      <div class="after"></div>
    </div>`, 't-' + q.topic);
  app.querySelector('.quit').onclick = () => start(true);
  app.querySelectorAll('.opt').forEach((b) => (b.onclick = () => answer(options[b.dataset.i], options)));
  if (before) {
    const box = app.querySelector('figure .ph');
    loadPhoto(box, p, 'big', hide ? 'Photo for this question' : q.name, hide, () => {
      if (!box.isConnected) return;
      app.querySelector('figcaption').hidden = true;
      if (q.clue) box.innerHTML = `<span class="clue">The photo did not load. Clue: ${esc(q.clue)}</span>`;
      else app.querySelector('figure').hidden = true;
    });
  }
  focusHeading();
  const next = round[at + 1];
  if (next && next.photo && next.show === 'before' && next.kind !== 'pic') new Image().src = PHOTOS[next.photo].big;
}

function answer(choice, options) {
  const panel = app.querySelector('.panel');
  if (panel.classList.contains('answered')) return;
  panel.classList.add('answered');
  const q = round[at], right = choice === q.right, last = at === round.length - 1;
  if (right) score++; else missed.push({ q, choice });

  app.querySelectorAll('.opt').forEach((b, i) => {
    b.setAttribute('aria-disabled', 'true');
    const isRight = options[i] === q.right, isPick = options[i] === choice;
    if (!isRight && !isPick) return;
    b.classList.add(isRight ? 'right' : 'wrong');
    b.querySelector('.mark').textContent = isRight ? '✓' : '✗';
    b.querySelector('.tagline').textContent = isPick ? 'Your pick' : 'Answer';
  });
  app.querySelector('.status span:nth-child(2)').textContent = 'Score ' + score;
  const bar = app.querySelector('.progress');
  bar.setAttribute('aria-valuenow', at + 1);
  bar.firstElementChild.style.width = ((at + 1) / round.length) * 100 + '%';

  const cheers = ['Right!', 'Yes, that’s it!', 'Spot on!', 'Nailed it!'];
  const verdict = right ? cheers[score % cheers.length] : `Not quite. The answer: ${q.right}${/[.!?]$/.test(q.right) ? '' : '.'}`;
  const after = app.querySelector('.after');
  after.innerHTML = `
    <div class="feedback${right ? '' : ' no'}">
      <h3>${right ? '✓' : '✗'} ${esc(verdict)}</h3>
      <p>${esc(q.why)}</p>
      ${mapLink(q)}
    </div>
    <div class="next-wrap"><button type="button" class="btn next">${last ? 'See my result' : 'Next question'} &rarr;</button></div>`;
  live.textContent = `${verdict} ${q.why}`;

  const p = q.photo ? PHOTOS[q.photo] : null;
  if (p && q.show === 'after') {
    const fig = app.querySelector('figure');
    /* the photo goes under the explanation, so the answers do not jump */
    after.querySelector('.feedback').after(fig);
    fig.hidden = false;
    fig.style.marginTop = '12px';
    fig.querySelector('figcaption').innerHTML = creditHTML(p);
    loadPhoto(fig.querySelector('.ph'), p, 'big', q.name, false, () => { fig.hidden = true; });
  } else if (p && q.kind === 'pic') {
    const cap = app.querySelector('figcaption'), img = app.querySelector('figure img');
    cap.innerHTML = creditHTML(p);
    if (img) img.alt = q.name;
  }

  const next = after.querySelector('.next');
  next.onclick = () => { if (last) result(); else { at++; question(); } };
  next.focus({ preventScroll: true });
  /* bring the verdict into view, keeping the chosen answer on screen where there is room */
  const fb = after.querySelector('.feedback');
  const over = fb.getBoundingClientRect().bottom + after.querySelector('.next-wrap').offsetHeight - innerHeight;
  if (over > 0) scrollBy({ top: Math.min(over, Math.max(0, fb.getBoundingClientRect().top - 140)), behavior: calm() ? 'auto' : 'smooth' });
}

function result() {
  const [, title, text] = RESULTS[topic.id].find((r) => score >= r[0]);
  const prev = best(topic.id);
  const record = prev == null || score > prev;
  if (record) saveBest(topic.id, score);
  show(`
    <div class="panel result">
      <div class="banner">
        <p>${topic.title} &middot; ${topic.sub}</p>
        <p class="score">${score}<small>/${round.length}</small></p>
        <h1 data-focus tabindex="-1">${esc(title)}</h1>
        <p>${esc(text)}</p>
      </div>
      <div class="body">
        <p>${record ? (prev == null ? 'Saved as your best score here.' : 'A new best score!') : `Your best here: ${prev}/${ROUND}.`}</p>
        <div class="actions">
          <button type="button" class="btn wide" id="again">Play again</button>
          <button type="button" class="btn alt" id="change">Change topic</button>
          <button type="button" class="btn alt" id="share">Share</button>
        </div>
        <p class="share-note" id="share-note" aria-live="polite"></p>
      </div>
    </div>
    <section class="missed">
      <h2>${missed.length ? `The ones that got away (${missed.length})` : 'Nothing missed. A clean sweep!'}</h2>
      <ol>${missed.map(({ q, choice }) => `<li>
        <h3>${esc(q.q)}</h3>
        <p class="yours">✗ You said: ${esc(choice)}</p>
        <p class="truth">✓ Answer: ${esc(q.right)}</p>
        <p>${esc(q.why)}</p>
        ${mapLink(q)}
      </li>`).join('')}</ol>
    </section>`, 't-' + topic.id);
  app.querySelector('#again').onclick = () => play(topic.id);
  app.querySelector('#change').onclick = () => start(true);
  app.querySelector('#share').onclick = () => share(title);
  live.textContent = `You scored ${score} out of ${round.length}. ${title}.`;
  focusHeading();
}

/* The share sheet where there is one, else the clipboard, else the text on screen to copy by hand. */
function share(title) {
  const text = `I scored ${score}/${round.length} on the Kapuluan ${topic.title} quiz: “${title}”. How about you?`;
  const url = location.protocol.startsWith('http') ? location.href.split('#')[0] : '';
  const full = url ? `${text} ${url}` : text;
  const note = app.querySelector('#share-note');
  const copied = () => { note.textContent = 'Copied. Paste it anywhere.'; };
  const byHand = () => {
    const box = document.createElement('textarea');
    box.value = full; box.className = 'sr'; box.setAttribute('readonly', '');
    document.body.appendChild(box); box.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    box.remove();
    app.querySelector('#share').focus({ preventScroll: true });
    if (ok) copied(); else note.textContent = full;
  };
  const copy = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(full).then(copied, byHand);
    else byHand();
  };
  if (navigator.share) {
    navigator.share(url ? { text, url } : { text }).catch((e) => { if (e.name !== 'AbortError') copy(); });
  } else copy();
}

/* 1 to 4 pick an answer */
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-4]$/.test(e.key)) return;
  const b = app.querySelectorAll('.opt')[Number(e.key) - 1];
  if (b) b.click();
});

start(false);
})();
