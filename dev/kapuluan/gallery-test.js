/* Checks the photo gallery and the full screen view in a real browser. node dev/kapuluan/serve.mjs --samples, then open
   /kapuluan/samples/gallery-test.html. "Test ..." runs the checks and lists them. The other buttons show one view to look at. */
const f = document.getElementById('f'),
  out = document.getElementById('out'),
  n = document.getElementById('n');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 8000) => {
  const t = performance.now();
  while (performance.now() - t < ms) {
    try {
      const v = fn();
      if (v) return v;
    } catch {
      // the frame may not be ready yet
    }
    await wait(40);
  }
  return null;
};
const log = (s) => {
  out.textContent += '\n' + s;
};
let W,
  D,
  bad = 0;
const $ = (s) => D.querySelector(s),
  $$ = (s) => [...D.querySelectorAll(s)];
const ok = (name, v, more = '') => {
  if (!v) bad++;
  log((v ? 'ok   ' : 'BAD  ') + name + (v ? '' : ' ' + more));
};
async function size(w, h, hash = '#lasa') {
  f.style.width = w + 'px';
  f.style.height = h + 'px';
  await new Promise((r) => {
    f.onload = r;
    f.src = '../index.html?' + Math.random() + hash;
  });
  W = f.contentWindow;
  D = f.contentDocument;
  W.__errors = [];
  W.addEventListener('error', (e) => W.__errors.push(e.message));
  W.addEventListener('unhandledrejection', (e) => W.__errors.push(String(e.reason)));
  await until(() => $('#boot').classList.contains('done'), 20000);
  $('#k-hint').hidden = true;
}
const open = async (id) => {
  W.Kapuluan.mode.search(id)[0].choose();
  await wait(500);
};
const key = (el, k, o = {}) =>
  el.dispatchEvent(
    new W.KeyboardEvent('keydown', { key: k, code: k, bubbles: true, cancelable: true, ...o }),
  );
const ptr = (el, type, x, y, o = {}) =>
  el.dispatchEvent(
    new W.PointerEvent(type, {
      pointerId: 1,
      isPrimary: true,
      button: 0,
      clientX: x,
      clientY: y,
      bubbles: true,
      cancelable: true,
      pointerType: 'touch',
      ...o,
    }),
  );
const rect = (s) => $(s).getBoundingClientRect();
const wide = () => $('#sidebar').classList.contains('k-wide');
const viewer = () => $('dialog.k-viewer[open]');
window.show = async (what) => {
  // for pictures
  const [w, h, id, mode] = what;
  await size(w, h, id[1] || '#lasa');
  await open(id[0]);
  if (mode === 'full') {
    $('#k-wide').click();
  }
  if (mode === 'sheet') {
    $('#k-grip').click();
  }
  if (mode === 'large') {
    (await until(() => $('.k-shot'))).click();
  }
  out.textContent = JSON.stringify(what);
};
/* The checks need places with exactly 1 and 4 photos, so they do not depend on the real photos of today. */
function fixPhotos() {
  const all = W.PH_PHOTOS;
  const copy = (t) => ({ ...all[t], more: undefined, alt: `SAMPLE photo: this is ${t}` });
  delete all.Sisig.more;
  all.Uraro.more = ['Puto Calasiao', 'Piaya (food)', 'Binagol'].map(copy);
}
async function common() {
  log(`-- ${W.innerWidth} x ${W.innerHeight}`);
  fixPhotos();
  ok(
    'gallery files do not load at the start',
    !W.performance.getEntriesByType('resource').some((r) => /gallery/.test(r.name)),
  );
  await open('sisig');
  await until(() => $('.big img'));
  ok(
    '1 photo: no gallery, one picture',
    !$('.k-gallery') && $$('.big img').length === 1,
    $$('.big img').length,
  );
  ok(
    '1 photo: gallery files still not loaded',
    !W.performance.getEntriesByType('resource').some((r) => /gallery/.test(r.name)),
  );
  await open('uraro');
  const g = await until(() => $('.k-gallery'));
  ok('4 photos: gallery with 4 slides', g && $$('.k-shot').length === 4);
  await wait(600);
  await until(() => $('.k-slide img'));
  ok('photo 1 keeps its picture', $$('.k-slide')[0].querySelectorAll('img').length === 1);
  ok(
    'photos 2 to 4 wait',
    $$('.k-slide')
      .slice(1)
      .every((s) => !s.querySelector('img')),
  );
  const top = rect('h1.dname').top,
    b = rect('.k-gallery');
  ok(
    'gallery box is not empty and fits',
    b.height > 150 &&
      b.right <= W.innerWidth &&
      Math.abs($('.k-shots').clientHeight - b.height) < 2,
    JSON.stringify(b),
  );
  $('.k-next').click();
  await wait(900);
  ok('Next goes to 2', $('.k-count').textContent === '2 / 4', $('.k-count').textContent);
  ok('photo 2 loads', await until(() => $$('.k-slide')[1].querySelector('img.in')));
  ok('text did not move', Math.abs(rect('h1.dname').top - top) < 1, rect('h1.dname').top - top);
  ok('credit is of photo 2', /Photo: /.test($('.credit').textContent));
  key($$('.k-shot')[1], 'ArrowRight');
  key($$('.k-shot')[1], 'ArrowRight');
  await wait(1100);
  ok(
    'two quick arrow keys go to 4',
    $('.k-count').textContent === '4 / 4',
    $('.k-count').textContent,
  );
  ok('Next is off at the end', $('.k-gallery .k-next').getAttribute('aria-disabled') === 'true');
  $('.k-gallery .k-next').click();
  await wait(300);
  ok('Next at the end stays', $('.k-count').textContent === '4 / 4');
  ok('one tab stop on the photos', $$('.k-shot').filter((x) => x.tabIndex === 0).length === 1);
  // large
  $$('.k-shot')[3].click();
  await wait(500);
  ok(
    'a press opens the large photos at 4',
    viewer() && $('.k-view-count').textContent === '4 of 4',
    viewer() && $('.k-view-count').textContent,
  );
  ok('focus is in the dialog', viewer().contains(D.activeElement));
  const v = viewer().getBoundingClientRect();
  ok(
    'dialog fills the window',
    v.width === W.innerWidth && Math.abs(v.height - W.innerHeight) < 1,
    JSON.stringify(v),
  );
  const vis = [
    '.k-view-close',
    '.k-zoom',
    '.k-view-nav .k-prev',
    '.k-view-nav .k-next',
    '.k-view-credit',
  ].filter((s) => {
    const r = rect(s);
    return !(
      r.top >= 0 &&
      r.bottom <= W.innerHeight &&
      r.left >= 0 &&
      r.right <= W.innerWidth &&
      r.height > 10
    );
  });
  ok('all controls are on the screen', !vis.length, vis.join());
  key($('.k-viewer .k-shots'), 'ArrowLeft');
  await wait(800);
  ok(
    'arrow left goes to 3',
    $('.k-view-count').textContent === '3 of 4',
    $('.k-view-count').textContent,
  );
  $$('.k-thumbs button')[0].click();
  await wait(500);
  ok('a thumbnail goes to 1', $('.k-view-count').textContent === '1 of 4');
  $('.k-zoom').click();
  await wait(100);
  const z = $('.k-zoomed');
  ok('zoom in', z && z.scrollWidth > 2 * z.clientWidth);
  key($('.k-viewer .k-shots'), 'ArrowRight');
  ok('arrow moves the zoomed photo, not the strip', $('.k-view-count').textContent === '1 of 4');
  $('.k-view-nav .k-next').click();
  await wait(800);
  ok(
    'Next zooms out and goes to 2',
    !$('.k-zoomed') && $('.k-view-count').textContent === '2 of 4',
    $('.k-view-count').textContent,
  );
  $('.k-view-close').click();
  await wait(500);
  ok('Close: dialog is gone', !$('dialog.k-viewer'));
  ok(
    'panel shows the same photo',
    $('.k-count').textContent === '2 / 4',
    $('.k-count').textContent,
  );
  ok('focus is on that photo', D.activeElement === $$('.k-shot')[1]);
  ok('panel is still open', $('#sidebar').classList.contains('open'));
  ok('no history step is left', !(W.history.state && W.history.state.kLayer));
  $$('.k-shot')[1].click();
  await wait(400);
  W.history.back();
  await wait(500);
  ok(
    'Back closes the large photos only',
    !viewer() && $('#sidebar').classList.contains('open') && W.location.hash === '#lasa',
  );
  $$('.k-shot')[1].click();
  await wait(400);
  let t = $('.k-viewer .k-shots');
  ptr(t, 'pointerdown', 150, 300);
  ptr(t, 'pointermove', 152, 330);
  ptr(t, 'pointermove', 153, 360);
  await wait(400);
  ptr(t, 'pointerup', 153, 360);
  await wait(300);
  ok('a short slow pull does not close', !!viewer() && !t.style.transform);
  ptr(t, 'pointerdown', 150, 200);
  ptr(t, 'pointermove', 152, 260);
  ptr(t, 'pointermove', 153, 400);
  ptr(t, 'pointerup', 153, 400);
  await wait(500);
  ok('a pull down closes', !viewer());
  $$('.k-shot')[1].click();
  await wait(400);
  t = $('.k-viewer .k-shots');
  for (let i = 0; i < 2; i++) {
    ptr(t, 'pointerdown', 150, 300);
    ptr(t, 'pointerup', 150, 300);
  }
  ok('two taps zoom', !!$('.k-zoomed'));
  $('.k-view-close').click();
  await wait(400);
  await open('balut');
  await until(() => $('.k-gallery'));
  $('.k-next').click();
  await until(() => $$('.k-slide')[1].querySelector('.k-fail button'), 12000);
  const fail = $$('.k-slide')[1].querySelector('.k-fail');
  ok(
    'a photo that fails says so, with Try again',
    fail && !fail.hidden && fail.querySelector('button'),
    fail && fail.textContent,
  );
  await open('balut');
  await until(() => $('.k-gallery'));
  ok('12 photos', $$('.k-shot').length === 12);
  $$('.k-shot')[0].click();
  await wait(400);
  $$('.k-thumbs button')[11].click();
  await wait(600);
  const l = $$('.k-thumbs button')[11].getBoundingClientRect();
  ok(
    'last thumbnail is in view',
    $('.k-view-count').textContent === '12 of 12' && l.right <= W.innerWidth + 1,
    l.right,
  );
  $('.k-view-close').click();
  await wait(400);
}
async function desktop() {
  await size(1280, 800);
  await common();
  await open('uraro');
  await until(() => $('.k-gallery'));
  const b = $('#k-wide');
  ok(
    'full screen button shows with words',
    b.offsetWidth > 60 && /Full screen/.test(b.textContent),
  );
  b.focus();
  b.click();
  await wait(600);
  ok('panel fills the window', wide() && rect('#sidebar').width === 1280, rect('#sidebar').width);
  ok('photo on the left, text on the right', rect('.k-gallery').right < rect('h1.dname').left);
  ok(
    'gallery follows the new width',
    Math.abs(($('.k-shots').scrollLeft / $('.k-shots').clientWidth) % 1) < 0.01,
  );
  ok(
    'map controls are out of the Tab order',
    $('#view').inert && $('#k-top').inert && $('#k-controls').inert,
  );
  ok('focus stays on the button', D.activeElement === b && /Exit/.test(b.textContent));
  const goal = JSON.stringify(W.kapuluan.goal);
  key($('#sb-body'), 'ArrowUp');
  key(b, 'ArrowLeft');
  await wait(200);
  ok('keys do not move the map', JSON.stringify(W.kapuluan.goal) === goal);
  $('.k-shot').click();
  await wait(400);
  ok('large photos open over full screen', !!viewer());
  W.history.back();
  await wait(500);
  ok('Back 1: photos close, full screen stays', !viewer() && wide());
  W.history.back();
  await wait(500);
  ok(
    'Back 2: full screen ends, panel stays',
    !wide() && $('#sidebar').classList.contains('open') && !$('#view').inert,
  );
  b.click();
  await wait(300);
  key(b, 'Escape');
  await wait(400);
  ok('Escape 1 ends full screen', !wide() && $('#sidebar').classList.contains('open'));
  ok('no history step is left', !(W.history.state && W.history.state.kLayer));
  key(b, 'Escape');
  await wait(400);
  ok('Escape 2 closes the panel', !$('#sidebar').classList.contains('open'));
  await open('uraro');
  b.click();
  await wait(200);
  $('#sb-back').click();
  await wait(500);
  ok('Back to the list stays in full screen', wide() && $$('.card').length > 0);
  $$('.card')[0].click();
  await wait(400);
  ok('a card opens in full screen', wide() && !!$('.k-place'));
  $('#sb-close').click();
  await wait(500);
  ok(
    'Close from full screen shows the map',
    !wide() && !$('#sidebar').classList.contains('open') && !$('#view').inert,
  );
  await open('uraro');
  b.click();
  await wait(300);
  f.style.width = '700px';
  await wait(500);
  ok('a narrow window ends full screen', !wide());
  f.style.width = '1280px';
  await wait(300);
  W.location.hash = '#bundok';
  await until(() => W.Kapuluan.state.overlay === 'bundok');
  await wait(300);
  W.Kapuluan.mode.search('ragang')[0].choose();
  await wait(400);
  ok(
    '0 photos: stand-in in the side panel, no gallery',
    !$('.k-gallery') && !$('.big img') && $('.big').offsetHeight > 50,
  );
  b.click();
  await wait(400);
  ok('0 photos: no photo area in full screen', $('.big').offsetHeight === 0);
  b.click();
  await wait(300);
  b.click();
  W.location.hash = '#likha';
  await until(() => W.Kapuluan.state.overlay === 'likha');
  await wait(400);
  ok('a new overlay ends full screen', !wide() && !$('#view').inert);
  ok('no errors', !W.__errors.length, W.__errors.join(' | '));
}
async function phone(w, h) {
  await size(w, h);
  await common(true);
  await open('uraro');
  ok('no full screen button on a phone', $('#k-wide').offsetWidth === 0);
  $('#k-grip').click();
  await wait(900);
  ok('sheet goes to full height', $('#sidebar').dataset.at === 'full', $('#sidebar').dataset.at);
  ok(
    'no sideways scroll',
    D.documentElement.scrollWidth <= w && $('#sb-body').scrollWidth <= $('#sb-body').clientWidth,
  );
  ok('no errors', !W.__errors.length, W.__errors.join(' | '));
}
const act = {
  'Test computer': desktop,
  'Test 390': () => phone(390, 844),
  'Test 360': () => phone(360, 740),
};
for (const [k, fn] of Object.entries(act)) {
  const b = document.createElement('button');
  b.textContent = k;
  b.onclick = async () => {
    out.textContent = k;
    bad = 0;
    try {
      await fn();
    } catch (e) {
      bad++;
      log('STOP ' + e.stack);
    }
    log(`DONE, ${bad} bad`);
    out.textContent = out.textContent.split('\n').slice(-1)[0] + '\n' + out.textContent;
  };
  n.append(b);
}
const views = {
  'PC side': [1280, 800, ['uraro']],
  'PC full': [1280, 800, ['uraro'], 'full'],
  'PC large': [1280, 800, ['uraro'], 'large'],
  'PC one full': [1280, 800, ['tawilis'], 'full'],
  'Phone half': [390, 844, ['uraro']],
  'Phone sheet': [390, 844, ['uraro'], 'sheet'],
  'Phone large': [390, 844, ['uraro'], 'large'],
  'Phone side': [844, 390, ['uraro'], 'large'],
  '900 full': [900, 700, ['uraro'], 'full'],
};
for (const [k, v] of Object.entries(views)) {
  const b = document.createElement('button');
  b.textContent = k;
  b.onclick = () => window.show(v);
  n.append(b);
}
