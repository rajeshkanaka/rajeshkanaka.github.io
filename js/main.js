// The app: turns page scroll into a walk, moves the camera, and shows the words for each plate.
import { person, writingMore, openSourceMore } from './data.js';
import {
  exhibits, stops, WALL_X, END_Z, FINAL_Z, GATE_Z, START_Z, LENGTH, EYE, STAND,
  pOfZ, zOfP, dwell, clockAt, clamp, smooth, lerp,
} from './layout.js';

const $ = (id) => document.getElementById(id);
const body = document.body;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const modeBtn = $('modeBtn');
let world = null;
let walking = false;

function canWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

// ---------------------------------------------------------------- text mode / walk mode
function showText() {
  walking = false;
  body.classList.remove('walk', 'past-hero');
  body.classList.add('text');
  modeBtn.textContent = 'Take the 3D walk';
  modeBtn.hidden = !canWebGL();
  window.scrollTo(0, 0);
}

async function showWalk() {
  body.classList.remove('text');
  body.classList.add('walk');
  modeBtn.textContent = 'Read as text';
  if (!world) {
    try {
      const [{ buildWorld }, { fontsReady }] = await Promise.all([import('./world.js'), import('./paint.js')]);
      await fontsReady();
      const big = Math.min(innerWidth, innerHeight) >= 700 && (navigator.deviceMemory || 8) >= 4;
      world = buildWorld($('scene'), { big });
      setup();
    } catch (err) {
      console.error(err);
      showText();
      return;
    }
  }
  walking = true;
  onResize();
  window.scrollTo(0, 0);
  jumpFromHash();
  requestAnimationFrame((t) => { last = t; frame(t); });
}

modeBtn.addEventListener('click', () => { closeDrawer(); if (body.classList.contains('text')) showWalk(); else showText(); });

// ---------------------------------------------------------------- scroll <-> place on the walk
const track = $('track');
let maxScroll = 1;
let p = 0;              // smoothed place, 0..1
let last = 0;
let active = -1;        // plate in front of the camera
let chapter = '';
let tween = null;

const scrollP = () => clamp(window.scrollY / maxScroll);

let trackFor = 0;
function onResize() {
  if (!world) return;
  // the length of the scroll only changes with the width, so a phone's address bar sliding away does not move you
  if (trackFor !== innerWidth) { trackFor = innerWidth; track.style.height = `${Math.round(LENGTH * innerHeight * 0.3 + innerHeight)}px`; }
  maxScroll = Math.max(1, track.offsetHeight - innerHeight);
  const cv = $('scene');
  world.resize(cv.clientWidth || innerWidth, cv.clientHeight || innerHeight);
  railW = $('railLine').clientWidth; shown.sun = -1;
}

function walkTo(z, fast = false) {
  const to = pOfZ(z) * maxScroll, from = window.scrollY;
  if (reduced || fast) { window.scrollTo(0, to); return; }
  const dist = Math.abs(to - from) / innerHeight;
  tween = { from, to, t0: performance.now(), dur: clamp(450 + dist * 260, 500, 2600) };
}
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
for (const ev of ['wheel', 'touchstart', 'keydown']) window.addEventListener(ev, () => { tween = null; }, { passive: true });

// How quickly the camera follows the scroll. A trackpad already scrolls smoothly, so follow it closely;
// a mouse wheel moves in steps, so smooth those more.
let follow = 10;
window.addEventListener('wheel', (e) => { follow = e.deltaMode === 0 && Math.abs(e.deltaY) < 48 ? 18 : 8; }, { passive: true });
window.addEventListener('touchstart', () => { follow = 16; }, { passive: true });
window.addEventListener('keydown', () => { follow = 9; }, { passive: true });

// ---------------------------------------------------------------- camera
let look = null, pos = null;
function placeCamera(z) {
  const cam = world.camera;
  const narrow = cam.aspect < 0.8;
  const hero = smooth(GATE_Z - 1, START_Z - 0.4, z);
  const end = smooth(Math.min(END_Z + 17, exhibits[exhibits.length - 1].standZ - 2.2), FINAL_Z, z);

  // how strongly the head is turned to the wall: full while passing plates, forward between chapters
  let turn = 0, wideTurn = 0;
  for (const ex of exhibits) {
    const d = Math.max(0, Math.abs(z - ex.standZ) - (ex.w - 1.2) / 2);
    const t = 1 - smooth(1.7, 3.5, d);
    turn = Math.max(turn, t);
    if (ex.wide) wideTurn = Math.max(wideTurn, t);
  }

  const sideX = narrow ? lerp(1.45, 1.95, wideTurn) : 1.15;      // on a phone, step back from the two wide walls
  let x = lerp(sideX * (0.55 + 0.45 * turn), narrow ? 0 : -1.9, smooth(GATE_Z - 3.5, START_Z, z));
  x = lerp(x, 0, end);
  pos.set(x, lerp(EYE, 1.72, hero), z);

  look.set(lerp(-0.5, WALL_X, turn), lerp(1.5, narrow ? 1.38 : 1.66, turn), z - lerp(8, STAND, turn));
  if (hero > 0) {
    const hx = narrow ? 0 : -3.0, hy = narrow ? 3.5 : 2.55, hz = narrow ? GATE_Z : GATE_Z - 2;
    look.set(lerp(look.x, hx, hero), lerp(look.y, hy, hero), lerp(look.z, hz, hero));
  }
  if (end > 0) look.set(lerp(look.x, narrow ? 0 : -1.5, end), lerp(look.y, narrow ? 1.3 : 1.75, end), lerp(look.z, END_Z, end));
  pos.y += Math.sin(z * 2.3) * 0.011 * (1 - hero);              // the small rise and fall of walking
  cam.position.copy(pos);
  cam.lookAt(look);
  par.x += (par.tx - par.x) * 0.06; par.y += (par.ty - par.y) * 0.06;   // the view leans a little towards the pointer
  cam.rotateY(-par.x * 0.04); cam.rotateX(-par.y * 0.022);
}
const par = { x: 0, y: 0, tx: 0, ty: 0 };
window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !reduced) { par.tx = (e.clientX / innerWidth) * 2 - 1; par.ty = (e.clientY / innerHeight) * 2 - 1; } }, { passive: true });

// ---------------------------------------------------------------- overlay: caption, rail, contact
const caption = $('caption'), reach = $('reach');
const railStops = [];

function captionFor(ex) {
  const d = ex.data;
  switch (ex.kind) {
    case 'about': return ['About', person.name, `${person.role}. ${person.place}.`];
    case 'work': return ['Selected work', d.title, d.line];
    case 'job': return [`Experience, ${d.from}${d.to ? ` to ${d.to}` : ''}`, d.company, d.title];
    case 'article': return [`Writing, ${d.outlet}`, d.title, d.sub];
    case 'repo': return ['Open source', d.name, d.line];
    case 'skills': return ['Skills', 'What I work with', d.map((s) => s.area).join(', ')];
    case 'edu': return [`Education, ${d.year}`, d.school, d.detail];
    case 'cert': return ['Certifications', `${d.length} certifications`, d.map((t) => t.split(', ')[0]).filter((v, i, arr) => arr.indexOf(v) === i).join(', ')];
    default: return ['', '', ''];
  }
}

function setActive(i) {
  if (i === active) return;
  active = i;
  if (world) world.setActive(i);
}

// One line that introduces each chapter as you walk under its board.
const INTRO = {
  about: 'A short introduction.',
  work: 'Four pieces of work I am proud of.',
  experience: 'Nine roles, newest first.',
  writing: 'Articles on agentic coding and AI engineering.',
  'open-source': 'Tools and teaching aids, built in the open.',
  skills: 'What I work with, where I studied, and my certifications.',
};

let capKey = '';
function showCaption(key, c) {
  if (key === capKey) return;
  capKey = key;
  if (!key) { caption.hidden = true; return; }
  $('capWhere').textContent = c.where; $('capTitle').textContent = c.title; $('capLine').textContent = c.line;
  $('capOpen').hidden = !c.button;
  caption.classList.toggle('caption--right', !!c.right);       // keep clear of the wide painted pieces
  caption.classList.toggle('caption--chapter', !!c.chapter);
  caption.hidden = false;
  caption.classList.remove('is-in'); void caption.offsetWidth; caption.classList.add('is-in');
}

// The sun marker in the rail takes the colour of the hour.
const TINTS = [[0, [247, 216, 134]], [0.42, [236, 166, 30]], [0.8, [236, 140, 32]], [0.93, [220, 92, 42]], [1, [150, 64, 46]]];
function sunTint(t) {
  let i = 0;
  while (i < TINTS.length - 2 && t > TINTS[i + 1][0]) i++;
  const [a, ca] = TINTS[i], [b, cb] = TINTS[i + 1], k = clamp((t - a) / (b - a));
  return `rgb(${ca.map((v, j) => Math.round(lerp(v, cb[j], k))).join(',')})`;
}

function buildRail() {
  const line = $('railLine');
  const short = { work: 'Work', skills: 'Skills', about: 'About' };
  stops.forEach((s) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'rail__stop'; b.textContent = short[s.key] || s.title;
    b.setAttribute('aria-label', `Go to ${s.title}`);
    b.style.left = `${s.p * 100}%`;
    b.addEventListener('click', () => { closeDrawer(); walkTo(s.z); });
    line.appendChild(b); railStops.push(b);
  });
}

function buildReach() {
  reach.innerHTML = `<h2>Get in touch</h2>
    <p>Happy to talk about AI platforms, agentic systems and engineering teams.</p>
    <dl>
      <dt>Email</dt><dd><a href="mailto:${esc(person.email)}">${esc(person.email)}</a></dd>
      <dt>Phone</dt><dd><a href="tel:${esc(person.phone.replace(/\s/g, ''))}">${esc(person.phone)}</a></dd>
      ${person.links.map((l) => `<dt>${esc(l.label)}</dt><dd><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.text)}</a></dd>`).join('')}
    </dl>`;
}

const shown = { past: null, hero: -1, clock: '', sun: -1, tint: '' };
let railW = 0;
function updateOverlay(z) {
  const past = p > 0.022;
  if (past !== shown.past) { shown.past = past; body.classList.toggle('past-hero', past); }
  const heroO = Math.round((1 - smooth(0.002, 0.02, p)) * 100) / 100;
  if (heroO !== shown.hero) { shown.hero = heroO; $('hero').style.opacity = String(heroO); }

  let best = -1, bestD = 1e9;
  for (const ex of exhibits) {
    const d = Math.abs(z - ex.standZ), reachD = ex.wide ? ex.w / 2 + 0.2 : 1.25;
    if (d < reachD && d < bestD) { best = ex.index; bestD = d; }
  }
  let cap = null;
  if (!drawerOpen) {
    setActive(best);
    if (best >= 0) {
      const [where, title, line] = captionFor(exhibits[best]);
      cap = [`ex${best}`, { where, title, line, button: true, right: exhibits[best].wide }];
    } else {
      const s = stops.find((x) => INTRO[x.key] && z <= x.signZ + 5.5 && z > x.z + 1.25);
      if (s && p > 0.022) cap = [`ch${s.key}`, { where: clockAt(pOfZ(s.signZ)), title: s.title, line: INTRO[s.key], chapter: true }];
    }
  }
  showCaption(cap ? cap[0] : '', cap ? cap[1] : null);
  reach.hidden = drawerOpen || p < 0.985;

  let cur = null;
  for (const s of stops) if (z <= s.signZ + 5.5) cur = s;
  const key = cur ? cur.key : '';
  if (key !== chapter) {
    chapter = key;
    $('railChapter').textContent = cur ? cur.title : 'At the gate';
    railStops.forEach((b, i) => b.setAttribute('aria-current', String(stops[i].key === key)));
    try { history.replaceState(null, '', key ? `#${key}` : location.pathname + location.search); } catch { /* not allowed in some frames */ }
  }
  const clock = clockAt(p);
  if (clock !== shown.clock) { shown.clock = clock; $('railClock').textContent = clock; }
  const sunX = Math.round(p * railW * 2) / 2;
  if (sunX !== shown.sun) {            // moved with transforms only, so the page does no layout work while you scroll
    shown.sun = sunX;
    $('railSun').style.transform = `translate3d(${sunX}px,0,0)`;
    $('railDone').style.transform = `scaleX(${p.toFixed(4)})`;
  }
  const tint = sunTint(p);
  if (tint !== shown.tint) { shown.tint = tint; $('railSun').style.background = tint; }
}

// ---------------------------------------------------------------- drawer
const drawer = $('drawer');
let drawerOpen = false, drawerFrom = null;

function drawerHtml(ex) {
  const d = ex.data;
  const paras = (list) => list.map((t) => `<p class="text">${esc(t)}</p>`).join('');
  const out = (label, url) => `<a class="plate-btn plate-btn--solid" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  switch (ex.kind) {
    case 'about':
      return `<h2 id="drawerTitle">${esc(person.name)}</h2><p class="sub">${esc(person.headline)}</p>${paras(person.about)}
        <dl class="facts">${person.facts.map((f) => `<div><dt>${esc(f.value)}</dt><dd>${esc(f.label)}</dd></div>`).join('')}</dl>
        <p class="meta">Languages: ${esc(person.languages.join(', '))}</p>`;
    case 'work':
      return `<h2 id="drawerTitle">${esc(d.title)}</h2><p class="sub">${esc(d.line)}</p>${paras(d.body)}
        <ul class="tags">${d.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
    case 'job':
      return `<p class="years">${esc(d.from)}${d.to ? ` to ${esc(d.to)}` : ''}</p><h2 id="drawerTitle">${esc(d.company)}</h2>
        <p class="sub">${esc(d.title)}</p>${paras(d.notes)}`;
    case 'article':
      return `<p class="meta">${esc(d.outlet)}, ${esc(d.date)}, ${esc(d.read)}</p><h2 id="drawerTitle">${esc(d.title)}</h2><p class="sub">${esc(d.sub)}</p>
        <div class="links">${out('Read on Medium', d.url)}<a class="plate-btn" href="${esc(writingMore.url)}" target="_blank" rel="noopener">${esc(writingMore.label)}</a></div>`;
    case 'repo':
      return `<p class="meta">${esc(d.lang)}${d.licence ? `, ${esc(d.licence)} licence` : ''}</p><h2 id="drawerTitle">${esc(d.name)}</h2><p class="text">${esc(d.line)}</p>
        <div class="links">${out('Open on GitHub', d.url)}<a class="plate-btn" href="${esc(openSourceMore.url)}" target="_blank" rel="noopener">${esc(openSourceMore.label)}</a></div>`;
    case 'skills':
      return `<h2 id="drawerTitle">Skills</h2><dl class="skills">${d.map((s) => `<dt>${esc(s.area)}</dt><dd>${esc(s.items.join(', '))}</dd>`).join('')}</dl>`;
    case 'cert':
      return `<h2 id="drawerTitle">Certifications</h2>${d.map((t) => `<p class="text">${esc(t)}</p>`).join('')}`;
    case 'edu':
      return `<p class="years">${esc(d.year)}</p><h2 id="drawerTitle">${esc(d.school)}</h2><p class="sub">${esc(d.detail)}</p>`;
    default: return '';
  }
}

function openDrawer(i, moveCamera = true) {
  const ex = exhibits[i];
  if (!ex) return;
  if (!drawerOpen) drawerFrom = document.activeElement;
  drawerOpen = true;
  const group = exhibits.filter((x) => x.chapter === ex.chapter);
  $('drawerWhere').textContent = group.length > 1 ? `${ex.chapterTitle}, ${group.indexOf(ex) + 1} of ${group.length}` : ex.chapterTitle;
  $('drawerBody').innerHTML = drawerHtml(ex);
  $('drawerBody').scrollTop = 0;
  $('drawerPrev').disabled = i === 0; $('drawerNext').disabled = i === exhibits.length - 1;
  drawer.hidden = false;
  drawer.dataset.index = String(i);
  setActive(i); showCaption('', null);
  if (moveCamera) walkTo(ex.standZ);
  $('drawerClose').focus({ preventScroll: true });
}
function closeDrawer() {
  if (!drawerOpen) return;
  drawerOpen = false; drawer.hidden = true;
  if (drawerFrom && drawerFrom.focus) drawerFrom.focus({ preventScroll: true });
}
$('drawerClose').addEventListener('click', closeDrawer);
$('drawerPrev').addEventListener('click', () => openDrawer(Number(drawer.dataset.index) - 1));
$('drawerNext').addEventListener('click', () => openDrawer(Number(drawer.dataset.index) + 1));
$('capOpen').addEventListener('click', () => { if (active >= 0) openDrawer(active); });
$('startBtn').addEventListener('click', () => walkTo(stops[0].z));
$('mark').addEventListener('click', (e) => { e.preventDefault(); closeDrawer(); if (walking) walkTo(START_Z); else window.scrollTo(0, 0); });

// ---------------------------------------------------------------- pointer and keys
let THREE_ = null;
function setup() {
  buildRail(); buildReach();
  const cv = $('scene');
  import('./vendor/three.module.min.js').then((T) => {
    THREE_ = T; look = new T.Vector3(); pos = new T.Vector3();
    const ray = new T.Raycaster(), ptr = new T.Vector2();
    const pick = (e) => {
      const r = cv.getBoundingClientRect();
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ptr, world.camera);
      const hit = ray.intersectObjects(world.targets, false)[0];
      return hit && hit.distance < 9 ? hit.object.userData.index : -1;
    };
    cv.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const i = pick(e); world.setHover(i); cv.style.cursor = i >= 0 ? 'pointer' : ''; });
    cv.addEventListener('click', (e) => { const i = pick(e); if (i >= 0) openDrawer(i); else closeDrawer(); });
  });
  window.addEventListener('resize', onResize);
  window.addEventListener('hashchange', jumpFromHash);
  window.addEventListener('keydown', (e) => {
    if (!walking || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') { closeDrawer(); return; }
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
    if (typing) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const z = dwell(zOfP(scrollP()));
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      let i = active >= 0 ? active + dir : dir > 0 ? exhibits.findIndex((x) => x.standZ < z - 0.2) : exhibits.findLastIndex((x) => x.standZ > z + 0.2);
      if (dir > 0 && (active === exhibits.length - 1 || (i === -1 && active < 0))) { closeDrawer(); walkTo(FINAL_Z); return; }
      i = clamp(i, 0, exhibits.length - 1);
      if (drawerOpen) openDrawer(i); else walkTo(exhibits[i].standZ);
    }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && walking) requestAnimationFrame((t) => { last = t; frame(t); }); });
}

function jumpFromHash() {
  const key = location.hash.slice(1);
  if (key === 'text') { showText(); return; }
  const s = stops.find((x) => x.key === key);
  if (s && walking && key !== chapter) { walkTo(s.z, true); p = pOfZ(s.z); }
}

// ---------------------------------------------------------------- the loop
let raf = 0, firstFrame = true;
let slowSum = 0, slowN = 0, quality = 0, startedAt = 0;
function frame(t) {
  cancelAnimationFrame(raf);
  if (!walking || document.hidden || !look) { if (walking && !look) raf = requestAnimationFrame(frame); return; }
  const rawMs = t - last;
  const dt = Math.min(0.1, rawMs / 1000); last = t;
  // watch the frame time; if this device is not holding about 50 frames a second, lower the quality one step
  if (rawMs > 0 && rawMs < 250 && !firstFrame && t - startedAt > 2500) {
    slowSum += rawMs; slowN++;
    if (slowN >= 70) { if (slowSum / slowN > 20.5 && quality < 3) world.degrade(++quality); slowSum = 0; slowN = 0; }
  }
  if (tween) {
    const k = clamp((t - tween.t0) / tween.dur);
    window.scrollTo(0, lerp(tween.from, tween.to, ease(k)));
    if (k >= 1) tween = null;
  }
  const target = scrollP();
  p = reduced || firstFrame ? target : p + (target - p) * (1 - Math.exp(-dt * follow));
  if (Math.abs(target - p) < 0.00002) p = target;
  const z = dwell(zOfP(p));
  placeCamera(z);
  world.setDay(p, t / 1000);
  world.render();
  updateOverlay(z);
  if (firstFrame) { firstFrame = false; startedAt = t; requestAnimationFrame(() => body.classList.add('walk-ready')); }
  raf = requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- start
if (location.hash === '#text' || reduced || !canWebGL()) showText();
else showWalk();
