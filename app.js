const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const app = $('.app'), main = $('#main'), sheet = $('#sheet'), editor = $('#editor');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => JSON.parse(JSON.stringify(o));
const ICON = { Dumbbell: '<path d="M8 12h8"/><rect x="3" y="7" width="5" height="10" rx="1.5"/><rect x="16" y="7" width="5" height="10" rx="1.5"/>', Cable: '<path d="M5 21V3h9v5"/><path d="M14 8v6M10 18l4-4 4 4z"/>', Machine: '<path d="M5 3v18M19 3v18M5 7h14M5 17h14"/><rect x="9" y="10" width="6" height="7"/>', Kettlebell: '<path d="M8 10c-2-6 10-6 8 0"/><circle cx="12" cy="15" r="5.5"/>', Band: '<path d="M4 8c6-6 10 14 16 8M4 8v0M20 16v0"/><circle cx="4" cy="8" r="1.5"/><circle cx="20" cy="16" r="1.5"/>', Plate: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/>', Cardio: '<path d="M3 13h4l2-6 4 11 2.5-7 1.5 2h4"/>', Timed: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M10 2.5h4"/>', up: '<path d="M6 15l6-6 6 6"/>', grip: '<path d="M5 9h14M5 15h14"/>', back: '<path d="M9 5h11v14H9l-6-7zM12 9.5l5 5M17 9.5l-5 5"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>', find: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', lift: '<path d="M3 12h18M6 7v10M9 5v14M15 5v14M18 7v10"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', chart: '<path d="M4 19h16M6 15l4-5 4 3 5-7"/>', plus: '<path d="M12 5v14M5 12h14"/>', dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>', left: '<path d="M14 6l-6 6 6 6"/>', right: '<path d="M10 6l6 6-6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', pic: '<rect x="4" y="5" width="16" height="14" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="M5 17l5-4 3 2 3-3 3 3"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>' };
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

/* ---------- Saving: everything stays in this browser ---------- */
const db = new Promise((ok, no) => { const q = indexedDB.open('saiyan', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const load = async k => { const d = await db; return new Promise((ok, no) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
const chan = 'BroadcastChannel' in window ? new BroadcastChannel('saiyan') : null; // tells other open copies of the app
const write = async work => { const d = await db; return new Promise((ok, no) => { const t = d.transaction('kv', 'readwrite'); work(t.objectStore('kv')); t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); }); };
const store = (k, v) => write(kv => kv.put(v, k)).then(() => chan?.postMessage(k));
let warned = false;
const failed = () => { if (!warned) toast(blocked ? 'Your saved data could not be opened, so nothing is being saved. Close the app and open it again.' : 'Nothing is being saved in this window. Export a backup from Settings if you need this data.'); warned = true; };
let rev = 0, blocked = false; // rev counts saves; blocked: the saved data could not be read, so it must not be written over
const save = () => blocked ? Promise.resolve(failed()) : write(kv => { const q = kv.get('state'); q.onsuccess = () => { if (q.result && (q.result.rev || 0) !== rev) adopt(q.result, true); kv.put({ ...S, rev: ++rev }, 'state'); }; }).then(() => chan?.postMessage('state')).catch(failed);
const savePics = () => blocked ? Promise.resolve(failed()) : store('pics', P).catch(failed);
// Takes in what another open copy saved. Unsaved work here is added to it, never dropped.
function adopt(saved, mine) {
  const was = S, has = (list, x) => list.some(y => y.id === x.id), extra = k => mine ? was[k].filter(x => !has(saved[k], x)) : [];
  S = { ...clone(EMPTY), ...saved, set: { ...EMPTY.set, ...saved.set } }; rev = saved.rev || 0; delete S.rev;
  S.workouts = [...S.workouts, ...extra('workouts')]; S.routines = [...S.routines, ...extra('routines')];
  if (mine && was.active && !has(S.workouts, was.active)) S.active = was.active;
  refresh();
  if (ed?.mode === 'live') S.active ? ed.w = S.active : setTimeout(closeEditor);
}
if (chan) chan.onmessage = async ({ data }) => {
  if (blocked) return;
  const v = await load(data).catch(() => null); if (!v) return;
  if (data === 'state') { if ((v.rev || 0) === rev) return; adopt(v); if (ed?.mode === 'live' && !K) drawEditor(); } else if (data === 'pics') P = { goku: [], vegeta: [], ...v }; else X = v;
  if (!ed && !sheet.open) draw(true);
};
const EMPTY = { workouts: [], routines: [], custom: [], measures: [], active: null, set: { who: 'goku', rest: 120, bar: 20, bw: false, goal: 4, v: 2 } };
let S = clone(EMPTY), P = { goku: [], vegeta: [] }, R, kinds;
const kindOf = n => kinds.get(n)?.k || 'weight';
function refresh() { kinds = new Map([...EXERCISES, ...S.custom].map(e => [e.n, e])); R = buildRecords(S.workouts, kindOf); }

/* ---------- Words and numbers ---------- */
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dayText = (t, o = { weekday: 'long', day: 'numeric', month: 'short' }) => new Date(t).toLocaleDateString('en-GB', o);
const clock = s => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return `${h ? h + ':' + String(m).padStart(2, '0') : m}:${String(s % 60).padStart(2, '0')}`; };
const seconds = v => { const p = v.split(':').map(Number); return p.some(Number.isNaN) ? NaN : p.length === 1 ? p[0] : p.reduce((a, b) => a * 60 + b, 0); };
const kg = n => Math.round(n).toLocaleString('en-US');
function setText(s, k) {
  if (!s) return '';
  if (k === 'reps') return `${s.r} reps`;
  if (k === 'time') return clock(s.d);
  if (k === 'dist') return `${round((s.m || 0) / 1000)} km${s.d ? ` in ${clock(s.d)}` : ''}`;
  return `${k === 'added' ? '+' : k === 'assist' ? '−' : ''}${s.w || 0} × ${s.r || 0}`;
}
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const doneSets = w => w.ex.reduce((n, e) => n + e.sets.filter(s => s.done !== false).length, 0);
let toastTimer, undo = null;
function toast(t, back) { const el = $('.toast'); undo = back || null; el.innerHTML = `<span>${esc(t)}</span>${back ? '<button data-do="undo">Undo</button>' : ''}`; el.classList.toggle('act', !!back); el.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.classList.remove('on', 'act'); undo = null; }, back ? 5000 : 2600); }
const ago = t => { const d = Math.round((new Date(dayKey(Date.now())) - new Date(dayKey(t))) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d < 14 ? `${d} days ago` : dayText(t, { day: 'numeric', month: 'short' }); };

/* ---------- Pictures: the form changes as the workout goes on ---------- */
const formTitle = f => f?.name ? `<div class="form">${(f.name.startsWith('Super Saiyan ') ? ['Super Saiyan', f.name.slice(13)] : [f.name]).map(t => title(t, f.glow)).join('')}</div>` : '';
const formAt = (q, pr) => { const l = P[S.set.who]; return l[pr ? l.length - 1 : stage(q, 1, l.length)]; };
let lastPic = {};
function picture(q, pr, where) {
  const list = P[S.set.who], n = list.length;
  if (!n) return `<button class="addpic" data-do="pics">${icon('pic')}Add ${S.set.who === 'goku' ? 'Goku' : 'Vegeta'} pictures</button>`;
  const i = pr ? n - 1 : stage(q, 1, n), fill = pr || !S.set.bw || q >= 1 ? 100 : Math.round((q * n - i) * 100), p = list[i];
  const pos = `object-position:${p.x}% ${p.y}%;transform:scale(${p.z / 100});transform-origin:${p.x}% ${p.y}%`;
  if (where in lastPic && lastPic[where] !== i && !calm) setTimeout(() => $(`[data-pic="${where}"]`)?.animate([{ filter: 'brightness(2.6)', transform: 'scale(1.05)' }, { filter: 'none', transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.23,1,.32,1)' }));
  lastPic[where] = i;
  return `<div class="pic ${p.cut ? '' : 'block'}" data-pic="${where}" style="--fill:${fill}%"><img class="mono" alt="" src="${p.src}" style="${pos}"><div class="col" style="position:absolute;inset:0"><img alt="" src="${p.src}" style="${pos}"></div>${fill > 0 && fill < 100 ? '<div class="edge"></div>' : ''}</div>`;
}
const embers = [[47, 60, 0], [54, 34, 1.1], [62, 80, .5], [71, 44, 1.7], [83, 70, .2], [91, 40, 1.4], [97, 62, .8]].map(([x, h, s]) => `<i class="ki" style="left:${x}%;height:${h}px;animation-delay:-${s}s"></i>`).join('');
// Clears a plain light or grey background, working in from the edges until it meets the ink outline.
function cutout(c) {
  const x = c.getContext('2d', { willReadFrequently: true }), { width: W, height: H } = c, img = x.getImageData(0, 0, W, H), d = img.data, gone = new Uint8Array(W * H), todo = [];
  const plain = i => { const a = d[i * 4], b = d[i * 4 + 1], e = d[i * 4 + 2]; return Math.max(a, b, e) - Math.min(a, b, e) < 26 && a + b + e > 96; };
  const visit = i => { if (!gone[i] && plain(i)) { gone[i] = 1; todo.push(i); } };
  for (let i = 0; i < W; i++) visit(i);
  for (let j = 0; j < H; j++) { visit(j * W); visit(j * W + W - 1); }
  let n = 0;
  while (todo.length) { const i = todo.pop(), u = i % W; n++; if (u) visit(i - 1); if (u < W - 1) visit(i + 1); if (i >= W) visit(i - W); if (i < W * (H - 1)) visit(i + W); }
  if (n < W * H * .08 || n > W * H * .85) return false; // no plain background, or it leaked into the figure
  // Drop loose specks: only pieces bigger than 1% of the picture are part of the figure.
  const seen = new Uint8Array(gone);
  for (let i = 0; i < W * H; i++) if (!seen[i]) {
    const part = [i]; seen[i] = 1;
    for (let k = 0; k < part.length; k++) { const j = part[k], u = j % W; for (const o of [u ? j - 1 : -1, u < W - 1 ? j + 1 : -1, j - W, j + W]) if (o >= 0 && o < W * H && !seen[o]) { seen[o] = 1; part.push(o); } }
    if (part.length < W * H * .01) for (const j of part) gone[j] = 1;
  }
  for (let i = 0; i < W * H; i++) {
    if (gone[i]) d[i * 4 + 3] = 0;
    else { const u = i % W, near = (u && gone[i - 1]) + (u < W - 1 && gone[i + 1]) + (i >= W && gone[i - W]) + (i < W * (H - 1) && gone[i + W]); if (near) d[i * 4 + 3] = 255 - near * 60; }
  }
  x.putImageData(img, 0, 0);
  return true;
}
async function addPicture(file) {
  const bmp = await createImageBitmap(file), q = Math.min(1, 1100 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * q); c.height = Math.round(bmp.height * q);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const plain = c.toDataURL('image/jpeg', .86), cut = cutout(c), out = cut ? c.toDataURL('image/webp', .9) : null;
  P[S.set.who].push({ src: cut ? out : plain, plain, cutSrc: out, cut, x: 50, y: bmp.height > bmp.width * 1.6 ? 58 : 30, z: 100, gold: goldHair(c) });
}
function goldHair(c) { const d = c.getContext('2d').getImageData(0, 0, c.width, Math.round(c.height * .6)).data; let n = 0, all = 0; for (let i = 0; i < d.length; i += 40) { if (!d[i + 3]) continue; all++; const [h, s, v] = hsv(d[i], d[i + 1], d[i + 2]); if (h > 38 && h < 70 && s > .3 && v > .5) n++; } return n / all > .12; }
// One gold-haired picture becomes five forms, in the order he reaches them.
async function makeForms(i) {
  const p = P[S.set.who][i], img = new Image(); img.src = p.src; await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0);
  P[S.set.who] = ORDER[S.set.who].map(form => [form, FORMS[form]]).map(([form, f]) => ({ ...p, src: form === 'ssj' ? p.src : recolour(c, form).toDataURL('image/webp', .9), plain: form === 'ssj' ? p.plain : null, cutSrc: form === 'ssj' ? p.cutSrc : null, gold: false, form, name: f.name, glow: f.glow }));
}

/* ---------- Calendar ---------- */
let tab = 'cal', cal = { y: 0, m: 0, day: '', open: true }, sub = null;
const onDay = key => S.workouts.filter(w => dayOf(w) === key).sort((a, b) => a.start - b.start);
const markOf = (w, n) => R.marks.get(`${w.id}|${n}`);
const prCount = w => new Set(w.ex.filter(e => markOf(w, e.n) === 'pr').map(e => e.n)).size;
function pickDay(key) { const [y, m] = key.split('-').map(Number); Object.assign(cal, { y, m: m - 1, day: key }); }
const STARS = { 1: [[50, 52]], 2: [[37, 44], [63, 60]], 3: [[50, 36], [35, 62], [65, 62]], 4: [[37, 38], [63, 38], [37, 64], [63, 64]], 5: [[50, 30], [29, 47], [71, 47], [38, 71], [62, 71]], 6: [[50, 28], [29, 40], [71, 40], [29, 64], [71, 64], [50, 76]], 7: [[50, 51], [50, 26], [28, 39], [72, 39], [28, 64], [72, 64], [50, 77]] };
const starPath = (x, y, q) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = Math.PI * i / 5 - Math.PI / 2, k = i % 2 ? q * .42 : q; return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`; }).join('L') + 'Z';
const ball = n => `<svg class="ball" viewBox="0 0 100 100" aria-hidden="true"><g fill="rgb(var(--sh) / .11)"><ellipse cx="58" cy="95" rx="42" ry="10"/><ellipse cx="57" cy="95" rx="34" ry="8"/><ellipse cx="56" cy="95" rx="26" ry="6"/></g><circle cx="50" cy="50" r="47" fill="#d9700a"/><circle cx="46" cy="46" r="42" fill="#f7981d"/><circle cx="42" cy="41" r="33" fill="#ffb636"/>${n ? `<path d="${STARS[n].map(([x, y]) => starPath(x, y, n === 1 ? 22 : n < 5 ? 15 : 12)).join('')}" fill="#c01708"/>` : ''}<path d="M84 60Q80 78 62 86Q78 74 84 60Z" fill="#ffd27a"/><ellipse cx="31" cy="25" rx="13" ry="7" transform="rotate(-38 31 25)" fill="#fff"/></svg>`;
// A calendar page with today's Dragon Ball on it.
const CALICON = '<svg class="calicon" viewBox="0 0 34 34" aria-hidden="true"><rect x="3" y="5" width="28" height="27" rx="7" fill="#fff" stroke="#101013" stroke-width="1.6"/><path d="M3 12.500V12a7 7 0 0 1 7-7h14a7 7 0 0 1 7 7v.5z" fill="#d8240f" stroke="#101013" stroke-width="1.6"/><path d="M11 2.500v5M23 2.500v5" stroke="#101013" stroke-width="3.400" stroke-linecap="round"/><path d="M11 2.500v5M23 2.500v5" stroke="#fff" stroke-width="1.200" stroke-linecap="round"/><circle cx="17" cy="22" r="8" fill="#d9700a"/><circle cx="16.400" cy="21.400" r="7" fill="#ffab2b"/><path d="' + STARS[4].map(([x, y]) => starPath(17 + (x - 50) * .16, 22 + (y - 50) * .16, 2.700)).join('') + '" fill="#c01708"/><ellipse cx="14.300" cy="17.800" rx="2.600" ry="1.300" transform="rotate(-30 14.300 17.800)" fill="#fff" opacity=".85"/></svg>';
function calendarView() {
  const today = dayKey(Date.now()), list = onDay(cal.day), isToday = cal.day === today, prs = list.reduce((n, w) => n + prCount(w), 0);
  const first = new Date(cal.y, cal.m, 1), lead = (first.getDay() + 6) % 7, len = new Date(cal.y, cal.m + 1, 0).getDate(), weeks = Math.ceil((lead + len) / 7), mkey = `${cal.y}-${String(cal.m + 1).padStart(2, '0')}`;
  const week = cal.day.startsWith(mkey) ? Math.floor((lead + +cal.day.slice(8) - 1) / 7) : 0;
  let balls = 0, cells = '', trained = 0;
  for (let i = 0; i < weeks * 7; i++) {
    const d = i - lead + 1;
    if (i % 7 === 0) cells += `<div class="week" ${!cal.open && i / 7 !== week ? 'inert' : ''}>`;
    if (d < 1 || d > len) cells += '<span></span>';
    else {
      const key = dayKey(new Date(cal.y, cal.m, d)), w = onDay(key), pr = w.some(prCount);
      if (pr) balls++; if (w.length) trained++;
      cells += `<button class="day ${w.length ? 'trained' : ''}" data-do="day" data-a="${key}" aria-pressed="${key === cal.day}" ${key > today ? 'disabled' : ''} aria-label="${d} ${MON[cal.m]}${pr ? `, new PR, Dragon Ball ${balls}` : w.length ? ', trained' : ''}">${d}${pr ? ball((balls - 1) % 7 + 1) : '<i></i>'}</button>`;
    }
    if (i % 7 === 6) cells += '</div>';
  }
  const power = list.reduce((v, w) => v + volume(w.ex), 0), best = Math.max(1, ...S.workouts.filter(w => Date.now() - w.start < 90 * 864e5).map(w => volume(w.ex)));
  const wish = S.wish && R.by.get(S.wish.n) && compare(S.wish, R.by.get(S.wish.n).allTimePR, kindOf(S.wish.n)) > 0 ? S.wish : null, next = isToday && !list.length && !S.active ? nextLift(S.workouts, R, Date.now()) : null;
  const plan = isToday && !list.length && !S.active ? planned() : null, q = list.length ? Math.min(.99, power / best) : 0, form = formAt(q, !!prs), glow = form?.glow || '#ffc83d';
  const read = next ? `<h2>Today: ${esc(next.n.replace(/ \(.*/, '').toLowerCase())}</h2><div class="big">${title(String(next.w), glow)}<small>kg × ${next.r}</small></div>`
    : list.length ? `<h2>${isToday ? 'Today' : dayText(list[0].start)}</h2><div class="big">${title(kg(power), glow)}</div><p class="mute small">power level, kg lifted</p>` : `<h2>${isToday ? 'Today' : dayText(cal.day + 'T12:00')}</h2><div class="big">${title(isToday ? 'Ready' : 'Rest', glow)}</div>`;
  const monday = new Date(); monday.setHours(0, 0, 0, 0); monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  const thisWeek = S.workouts.filter(w => w.start >= monday.getTime()).length, run = streak(S.workouts, Date.now());
  return `<div class="row head"><button class="round plain" data-do="month" data-a="-1" aria-label="Previous month">${icon('left')}</button><h1 class="grow">${title(MON[cal.m] + (cal.y === new Date().getFullYear() ? '' : ' ' + cal.y))}</h1><button class="round plain" data-do="month" data-a="1" aria-label="Next month" ${mkey >= today.slice(0, 7) ? 'disabled' : ''}>${icon('right')}</button><button class="round" data-do="pics" aria-label="Pictures">${icon('pic')}</button>
    <button class="btn" data-do="swap" aria-label="Switch fighter">${S.set.who === 'goku' ? 'Goku' : 'Vegeta'}</button></div>
  <section class="hero" style="--glow:${glow}">${prs ? embers : ''}${picture(q, !!prs, 'cal')}<div class="read">${read}${formTitle(form)}${prs ? `<p class="small">${count(prs, 'new PR')}</p>` : ''}</div>
    ${isToday ? `<button class="btn glow go" data-do="${S.active ? 'open' : plan ? 'startRoutine' : 'startPick'}" data-a="${plan ? esc(plan.id) : ''}">${S.active ? 'Continue' : plan ? `Start ${esc(plan.title.slice(0, 14))}` : list.length ? 'Train again' : 'Start workout'}</button>` : ''}</section>
  <div class="trio"><div><b>${run}</b>week streak</div><div><b>${thisWeek} of ${S.set.goal}</b>this week</div><div><b>${trained}</b>days in ${MON[cal.m].slice(0, 3)}</div></div>
  <section class="card calcard"><div class="dow mute"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
  <div class="month ${cal.open ? 'open' : ''}" style="--n:${weeks};--week:${week}"><div class="weeks">${cells}</div></div>
  <div class="row foot"><button class="hunt" data-do="balls" data-a="${balls}">${ball(Math.min(7, Math.max(1, balls)))}<span><b>${balls >= 7 ? 'All 7 Dragon Balls' : `${balls} of 7 Dragon Balls`}</b><br><span class="mute small">${wish ? `Wish: ${esc(wish.n.replace(/ \(.*/, ''))} ${setText(wish, kindOf(wish.n))}` : balls >= 7 ? 'Tap to make a wish' : 'One for each day you set a PR'}</span></span></button><button class="round plain more" data-do="expand" aria-expanded="${cal.open}" aria-label="${cal.open ? 'Show one week' : 'Show the month'}">${icon('down')}</button></div></section>
  ${list.map(workoutCard).join('')}`;
}
function workoutCard(w) {
  return `<section class="card"><div class="row"><div class="grow"><h2>${esc(w.title)}</h2><p class="mute small">${new Date(w.start).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}, ${count(Math.max(1, Math.round((w.end - w.start) / 6e4)), 'minute')}, ${count(doneSets(w), 'set')}</p></div><button class="round plain" data-do="workoutMenu" data-a="${w.id}" aria-label="Options for ${esc(w.title)}">${icon('dots')}</button></div>
    ${w.note ? `<p class="small" style="padding-bottom:8px">${esc(w.note)}</p>` : ''}${w.ex.map(e => {
      const k = kindOf(e.n), top = bestOf(e.sets, k), rest = e.sets.filter(s => s !== top), mark = markOf(w, e.n);
      return `<button class="item row lift" data-do="detail" data-a="${esc(e.n)}">${tile(e.n, mark)}<span class="grow"><b>${esc(e.n)}</b> ${mark ? `<span class="tag ${mark === 'match' ? 'same' : ''}">${mark === 'match' ? 'Matched' : 'PR'}</span>` : ''}<br><span class="mute small">${rest.length ? 'also ' + rest.map(s => setText(s, k)).join(', ') : 'One set'}</span></span><span class="num" ${k === 'dist' ? 'style="font-size:17px"' : ''}>${setText(top, k)}</span></button>`;
    }).join('')}</section>`;
}

/* ---------- Train: routines ---------- */
const exLine = ex => ex.map(e => e.n.replace(/ \(.*/, '')).join(', ') || 'No exercises yet';
const lastDone = r => S.workouts.filter(w => w.routine === r.id || w.title === r.title).reduce((t, w) => Math.max(t, w.start), 0);
const facts = r => `${count(r.ex.length, 'exercise')}, about ${estimate(r.ex, S.set.rest)} min${lastDone(r) ? `, last done ${ago(lastDone(r))}` : ''}`;
function trainView() {
  const folders = [...new Set(S.routines.map(r => r.folder || ''))].sort();
  return `<div class="row head"><h1>${title('Train')}</h1><button class="round" data-do="settings" aria-label="Settings">${icon('gear')}</button></div>
    <button class="btn dark wide" data-do="${S.active ? 'open' : 'startEmpty'}">${icon(S.active ? 'right' : 'plus')}${S.active ? 'Continue workout' : 'Start empty workout'}</button>
    ${planCard()}
    <div class="row" style="padding:20px 8px 0"><h2>My routines</h2><button class="btn" data-do="newRoutine">${icon('plus')}New</button></div>
    ${S.routines.length ? folders.map(f => `${f ? `<h3 class="mute" style="padding:14px 8px 0">${esc(f)}</h3>` : ''}${S.routines.filter(r => (r.folder || '') === f).map(r => `<section class="card routine"><div class="row"><button class="grow" style="text-align:left" data-do="routine" data-a="${r.id}"><h2>${esc(r.title)}</h2><p class="mute small">${facts(r)}</p></button><button class="round plain" data-do="routineMenu" data-a="${r.id}" aria-label="Options for ${esc(r.title)}">${icon('dots')}</button></div><p class="small" style="margin:6px 0 12px">${esc(exLine(r.ex))}</p><button class="btn dark" style="width:100%" data-do="startRoutine" data-a="${r.id}">Start</button></section>`).join('')}`).join('') : '<p class="empty">No routines yet. Pick a ready-made one below, build your own, or save any past workout as a routine.</p>'}
    <h2 style="padding:22px 8px 0">Ready-made routines</h2><div class="shelf">${TEMPLATES.map(([t, about, ex], i) => `<button class="card" data-do="template" data-a="${i}"><h2>${t}</h2><p class="mute small">${about}</p><p class="small" style="margin-top:8px">${count(ex.length, 'exercise')}</p></button>`).join('')}</div>`;
}
const planRows = ex => ex.map(e => `<button class="item row" data-do="info" data-a="${esc(e.n)}">${tile(e.n)}<span class="grow"><b>${esc(e.n)}</b><br><span class="mute small">${count(e.sets.length, 'set')}${e.sets.some(s => s.r || s.d || s.m) ? `: ${e.sets.map(s => s.r || s.d || s.m ? setText(s, kindOf(e.n)) : '–').join(', ')}` : ''}</span></span></button>`).join('');

/* ---------- Exercises ---------- */
const find = { q: '', m: '', e: '', max: 60 };
const allEx = () => [...S.custom, ...EXERCISES];
const used = n => R.by.get(n)?.sessions.length || 0;
const matches = f => searchExercises(allEx().filter(e => (!f.m || e.m === f.m) && (!f.e || e.q === f.e)), f.q, used);
const chips = (list, now, key, all) => `<div class="chips">${['', ...list].map(v => `<button data-do="chip" data-a="${key}" data-b="${esc(v)}" aria-pressed="${v === now}">${v ? esc(v) : all}</button>`).join('')}</div>`;
const KIT = ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight', 'Smith Machine', 'Kettlebell', 'EZ Bar', 'Band', 'Weighted', 'Assisted', 'Plate', 'Timed', 'Cardio'];
const filters = f => `<div class="searchbox">${icon('find')}<input class="in" type="search" data-find="q" value="${esc(f.q)}" placeholder="Search, for example rdl or cable fly" aria-label="Search exercises" autocomplete="off" autocapitalize="off" spellcheck="false">${f.q ? `<button data-do="clearFind" aria-label="Clear search">${icon('x')}</button>` : ''}</div>${chips(Object.keys(LIBRARY), f.m, 'm', 'All muscles')}${chips(KIT, f.e, 'e', 'All equipment')}`;
function exRow(e, act, chosen) {
  const rec = R.by.get(e.n), at = chosen.indexOf(e.n), last = rec?.sessions.at(-1), pickable = act === 'choose';
  return `<div class="item row exrow ${at >= 0 ? 'on' : ''}"><button class="row grow" data-do="${act}" data-a="${esc(e.n)}" ${pickable ? `aria-pressed="${at >= 0}"` : ''}>${at >= 0 ? `<span class="tile picked">${at + 1}</span>` : tile(e.n)}<span class="grow"><b>${esc(e.n)}</b><br><span class="mute small">${esc(e.m)}${last ? `. Last ${setText(last.top, rec.kind)}, ${ago(last.at)}` : ''}</span></span></button>${pickable ? `<button class="round plain" data-do="info" data-a="${esc(e.n)}" aria-label="About ${esc(e.n)}">${icon('info')}</button>` : rec ? `<span class="best small"><b>${setText(rec.allTimePR, rec.kind)}</b><br><span class="mute">PR</span></span>` : ''}</div>`;
}
function exList(f, act, chosen = []) {
  const hits = matches(f), bare = !f.q && !f.m && !f.e, row = e => exRow(e, act, chosen);
  if (!hits.length) return `<p class="empty">Nothing found for “${esc(f.q)}”${f.m || f.e ? ' with these filters' : ''}.</p><button class="btn well" style="width:100%;margin-bottom:12px" data-do="newExercise">${icon('plus')}Create “${esc(f.q || 'exercise')}”</button>`;
  const more = hits.length > f.max ? `<button class="btn well" style="width:100%;margin:10px 0" data-do="moreEx">Show more (${hits.length - f.max} left)</button>` : '';
  if (!bare) return `<p class="mute small" style="padding:4px 0">${count(hits.length, 'exercise')}</p>${hits.slice(0, f.max).map(row).join('')}${more}`;
  const recent = [...R.by].sort((a, b) => b[1].sessions.at(-1).at - a[1].sessions.at(-1).at).slice(0, 8).map(([n]) => kinds.get(n)).filter(Boolean), rest = allEx().sort((a, b) => a.n.localeCompare(b.n));
  let letter = '';
  return `${recent.length ? `<h3 class="cap">Recent</h3>${recent.map(row).join('')}` : ''}${rest.slice(0, f.max).map(e => { const c = /\d/.test(e.n[0]) ? '#' : e.n[0].toUpperCase(), h = c !== letter ? `<h3 class="cap">${letter = c}</h3>` : ''; return h + row(e); }).join('')}${more}`;
}
const exercisesView = () => `<div class="row head"><h1>${title('Exercises')}</h1><button class="btn" data-do="newExercise">${icon('plus')}New</button></div><div class="stickbar" id="exfilters">${filters(find)}</div><section class="card" id="exlist" style="padding-top:6px">${exList(find, 'detail')}</section>`;
function infoSheet(n) {
  const r = R.by.get(n), k = kindOf(n), i = kinds.get(n), back = sheet.open && sheet.querySelector('#picklist');
  openSheet(`<div class="row">${tile(n)}<h2 class="grow">${esc(n)}</h2></div><p class="mute small" style="margin:6px 0">${esc(i ? `${i.m}, ${i.q.toLowerCase()}` : '')}</p>${r ? `<div class="item row"><span>All-time PR</span><b>${setText(r.allTimePR, k)}</b></div><div class="item row"><span>${MON[new Date().getMonth()]} PR</span><b>${setText(r.monthlyPR[monthKey(Date.now())], k) || 'None yet'}</b></div><h3 class="cap">Last sessions</h3>${[...r.sessions].reverse().slice(0, 6).map(s => `<div class="item row"><span class="mute">${dayText(s.at, { day: 'numeric', month: 'short' })}</span><span style="text-align:right">${s.sets.map(x => setText(x, k)).join(', ')}</span></div>`).join('')}` : '<p class="empty">You have not logged this one yet.</p>'}<button class="btn dark wide" style="margin-top:12px" data-do="${back ? 'backPick' : 'close'}">${back ? 'Back to list' : 'Done'}</button>`);
}

const METRIC = { max: ['One-rep max', s => Math.max(0, ...s.sets.filter(x => x.t !== 'w').map(oneRepMax))], top: ['Heaviest', (s, k) => Math.abs(score(s.top, k)[0]) / (k === 'dist' ? 1000 : 1)], set: ['Best set volume', s => Math.max(0, ...s.sets.filter(x => x.t !== 'w').map(x => (x.w || 0) * (x.r || 0)))], vol: ['Session volume', s => volume([{ sets: s.sets }])], reps: ['Total reps', s => s.sets.reduce((t, x) => t + (x.t === 'w' ? 0 : x.r || 0), 0)] };
let metric = 'max', range = 0;
function detailView(n) {
  const rec = R.by.get(n), k = kindOf(n), info = kinds.get(n), loaded = k === 'weight', m = loaded ? metric : 'top';
  const top = `<div class="row head"><button class="round" data-do="back" aria-label="Back">${icon('left')}</button>${S.custom.includes(info) ? `<button class="round" data-do="dropExercise" data-a="${esc(n)}" aria-label="Delete exercise">${icon('x')}</button>` : ''}</div>${banner(n, esc(info ? `${info.m}, ${info.q.toLowerCase()}` : 'Not in the library'))}`;
  if (!rec) return top + '<p class="empty">You have not logged this yet. Your records and chart will appear after the first workout.</p>' + howCard(n);
  const month = rec.monthlyPR[monthKey(Date.now())], from = range ? Date.now() - range * 864e5 : 0;
  const pts = rec.sessions.filter(s => s.at >= from).map(s => ({ at: s.at, v: METRIC[m][1](s, k), note: setText(s.top, k) })).filter(p => p.v > 0);
  const best = Math.max(0, ...rec.sessions.flatMap(s => s.sets.filter(x => x.t !== 'w').map(oneRepMax)));
  return `${top}<div class="pair"><section class="card"><p class="mute small">All-time PR</p><div class="num big" style="font-weight:500;font-size:26px">${setText(rec.allTimePR, k)}</div><p class="mute small">${dayText(rec.allTimePR.at, { day: 'numeric', month: 'short', year: 'numeric' })}</p></section>
    <section class="card"><p class="mute small">${MON[new Date().getMonth()]} PR</p><div class="num big" style="font-weight:500;font-size:26px">${month ? setText(month, k) : 'None yet'}</div><p class="mute small">${loaded && best ? `One-rep max about ${Math.round(best)} kg` : count(rec.sessions.length, 'session')}</p></section></div>
  <section class="card">${loaded ? `<div class="chips inset">${Object.entries(METRIC).map(([id, [t]]) => `<button data-do="metric" data-a="${id}" aria-pressed="${id === m}">${t}</button>`).join('')}</div>` : ''}${lineChart(pts)}
    <div class="seg" style="margin-top:10px">${[[90, '3 months'], [365, '1 year'], [0, 'All time']].map(([d, t]) => `<button data-do="range" data-a="${d}" aria-pressed="${range === d}">${t}</button>`).join('')}</div></section>
  ${recordCards(n, rec, k)}${howCard(n)}
  <section class="card"><h2>Best set each month</h2>${Object.entries(rec.monthlyPR).reverse().map(([mo, s]) => `<div class="item row"><span>${MON[+mo.slice(5) - 1]} ${mo.slice(0, 4)}</span><b>${setText(s, k)}</b></div>`).join('')}</section>
  <section class="card"><h2>History</h2>${[...rec.sessions].reverse().slice(0, 40).map(s => `<button class="item row" data-do="goto" data-a="${s.day}"><span class="grow"><b>${dayText(s.at)}</b><br><span class="mute small">${s.sets.map(x => (x.t === 'w' ? 'warm-up ' : '') + setText(x, k)).join(', ')}</span></span></button>`).join('')}</section>`;
}

/* ---------- Charts ---------- */
let charts = 0; const chartData = {};
function lineChart(pts, unit = '') {
  if (pts.length < 2) return '<p class="empty">Two sessions are needed to draw a chart.</p>';
  const W = 330, H = 150, id = 'c' + charts++, v = pts.map(p => p.v), pad = (Math.max(...v) - Math.min(...v)) * .12 || 1, lo = Math.min(...v) - pad, hi = Math.max(...v) + pad, t0 = pts[0].at, t1 = pts.at(-1).at;
  const xy = pts.map(p => [36 + (t1 === t0 ? 0 : (p.at - t0) / (t1 - t0)) * (W - 48), 10 + (hi - p.v) / (hi - lo) * (H - 38)]), end = xy.at(-1), fmt = n => n >= 1000 ? round(n / 1000).toFixed(1) + 'k' : Math.round(n * 10) / 10;
  chartData[id] = { pts, xy, unit };
  return `<div class="chart" data-chart="${id}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="From ${fmt(v[0])} on ${dayText(t0)} to ${fmt(v.at(-1))} on ${dayText(t1)}">${[hi - pad, lo + pad].map(n => { const y = 10 + (hi - n) / (hi - lo) * (H - 38); return `<path d="M36 ${y}H${W - 8}" stroke="var(--line)"/><text x="30" y="${y + 4}" text-anchor="end">${fmt(n)}</text>`; }).join('')}
    <text x="36" y="${H - 4}">${dayText(t0, { day: 'numeric', month: 'short' })}</text><text x="${W - 8}" y="${H - 4}" text-anchor="end">${dayText(t1, { day: 'numeric', month: 'short' })}</text>
    <polyline points="${xy.join(' ')}" fill="none" stroke="var(--k)" stroke-width="2" stroke-linejoin="round"/><circle cx="${end[0]}" cy="${end[1]}" r="5" fill="var(--hot)" stroke="var(--p)" stroke-width="2"/></svg><div class="tip" hidden></div></div>`;
}
document.addEventListener('pointermove', hover); document.addEventListener('pointerdown', hover);
function hover(e) {
  const el = e.target.closest?.('[data-chart]'); if (!el) return;
  const { pts, xy, unit } = chartData[el.dataset.chart], box = el.getBoundingClientRect(), x = (e.clientX - box.left) / box.width * 330;
  const i = xy.reduce((a, p, j) => Math.abs(p[0] - x) < Math.abs(xy[a][0] - x) ? j : a, 0), dot = el.querySelector('circle'), tip = el.querySelector('.tip');
  dot?.setAttribute('cx', xy[i][0]); dot?.setAttribute('cy', xy[i][1]);
  tip.hidden = false; tip.textContent = `${dayText(pts[i].at, { day: 'numeric', month: 'short' })}: ${pts[i].note || Math.round(pts[i].v * 10) / 10 + unit}`;
  tip.style.left = Math.max(0, Math.min(box.width - tip.offsetWidth, xy[i][0] / 330 * box.width - tip.offsetWidth / 2)) + 'px';
}

/* ---------- Editor: live workout, past workout or routine ---------- */
let ed = null, prShow = null, wake = null, K = null;
const blank = (k, like) => like ? { ...clone(like), done: false, pr: undefined, rpe: undefined } : { t: 'n', done: false };
const lastSets = n => R.by.get(n)?.sessions.at(-1)?.sets || [];
// Last time's matching set: warm-ups line up with warm-ups, working sets with working sets.
function prevFor(e, j) { const warm = e.sets[j].t === 'w', same = s => (s.t === 'w') === warm, last = lastSets(e.n).filter(same); return last[e.sets.slice(0, j).filter(same).length] || (warm ? undefined : last.at(-1)); }
const newEx = n => { const prev = lastSets(n); return { n, note: '', ss: null, sets: prev.length ? prev.map(s => ({ t: s.t || 'n', done: false })) : [blank(), blank(), blank()] }; };
function begin(title, ex, routine) {
  if (S.active) return openEditor();
  S.active = { id: uid(), title, start: Date.now(), note: '', ex, routine: routine || null };
  lastPic.live = 0; save(); openEditor();
}
function openEditor() { ed = { mode: 'live', w: S.active }; prShow = null; K = null; drawEditor(true); if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => wake = l).catch(() => {}); }
function closeEditor() { if (undo && (ed?.mode !== 'live' || !S.active)) { undo = null; $('.toast').classList.remove('on', 'act'); } ed = null; K = null; editor.hidden = true; editor.innerHTML = ''; wake?.release(); wake = null; draw(); setTimeout(offerUpdate); }
function drawEditor(top) {
  const old = editor.querySelector('.scroll')?.scrollTop || 0, { mode, w } = ed, live = mode === 'live';
  editor.hidden = false; editor.classList.toggle('typing', !!K);
  editor.innerHTML = `<div class="scroll"><header class="bar ${live ? 'live' : ''}" id="stage">${live ? stageHTML() : `<div class="row"><button class="round" data-do="cancelEdit" aria-label="Cancel">${icon('x')}</button><input class="title" data-top="title" value="${esc(w.title)}" placeholder="${mode === 'routine' ? 'Routine name' : 'Workout name'}" aria-label="Name"><button class="btn dark" data-do="saveEdit">Save</button></div>`}</header>
    ${mode === 'edit' ? `<div class="pair"><label class="field mute small">Started<input class="in white" type="datetime-local" data-top="start" value="${local(w.start)}"></label><label class="field mute small">Minutes<input class="in white" inputmode="numeric" data-top="mins" value="${Math.round((w.end - w.start) / 6e4)}"></label></div>` : ''}
    ${mode === 'routine' ? `<label class="field mute small">Folder, if you want one<input class="in white" data-top="folder" value="${esc(w.folder)}" list="folders"></label><datalist id="folders">${[...new Set(S.routines.map(r => r.folder).filter(Boolean))].map(f => `<option value="${esc(f)}">`).join('')}</datalist>` : ''}
    ${w.ex.length ? w.ex.map(exCard).join('') : `<p class="empty">Add your first exercise to begin.</p>`}
    <button class="btn wide ${w.ex.length ? '' : 'dark'}" style="margin-top:10px" data-do="addEx">${icon('plus')}Add exercises</button>
    ${mode === 'routine' ? '' : `<textarea class="in white" style="margin-top:8px" rows="1" data-top="note" placeholder="Workout notes" aria-label="Workout notes">${esc(w.note)}</textarea>`}
    ${live ? '<button class="btn red" style="width:100%;background:none;margin-top:8px" data-do="discard">Discard workout</button>' : ''}</div>${K ? padHTML() : ''}`;
  editor.querySelector('.scroll').scrollTop = top ? 0 : old;
  if (K) showField();
  syncBack();
}
const local = t => { const d = new Date(t - new Date(t).getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); };
function stageHTML() {
  const w = S.active, total = w.ex.reduce((n, e) => n + e.sets.length, 0), done = doneSets(w), pr = prShow?.v === 'pr', q = total ? done / total : 0, form = formAt(q, pr), n = P[S.set.who].length || 1, glow = form?.glow || '#ffc83d';
  const before = S.workouts.filter(x => x.title === w.title && x.start < w.start).reduce((a, b) => !a || b.start > a.start ? b : a, null), vol = volume(w.ex), left = w.restEnd && !(w.restHold > Date.now()) ? (w.restEnd - Date.now()) / 1000 : 0, month = MON[new Date().getMonth()];
  return `<div class="shot">${pr ? embers + '<div class="wave"><i></i><i></i></div>' : ''}${picture(q, pr, 'live')}</div>
    <div class="row top"><button class="round" data-do="hide" aria-label="Hide workout">${icon('down')}</button><input class="title" data-top="title" value="${esc(w.title)}" aria-label="Workout name"><button class="btn glow" style="--glow:${glow}" data-do="finish">Finish</button></div>
    ${left > 0 ? `<div class="resting"><span class="mute small">Rest</span><span class="num">${clock(Math.ceil(left))}</span><div class="row"><button data-do="rest" data-a="-15">−15</button><button data-do="rest" data-a="15">+15</button><button data-do="rest" data-a="skip">Skip</button></div></div>`
    : prShow ? `<div class="says pr">${title({ pr: 'New PR', match: 'PR matched', month: `${month.slice(0, 3)} PR`, monthMatch: `${month.slice(0, 3)} PR matched` }[prShow.v], glow)}<span class="num">${setText(prShow.s, kindOf(prShow.n))}</span><span class="mute small">${{ pr: 'Best ever', match: 'Equals your best ever', month: `Best in ${month}`, monthMatch: `Equals your ${month} best` }[prShow.v]}</span></div>`
    : `<div class="says">${formTitle(form) || '<b>Sets done</b>'}<span class="small"><b style="font-size:17px">${done} of ${total}</b> sets</span><span class="mute small">${before ? `${kg(vol)} of ${kg(volume(before.ex))} kg last time` : `${kg(vol)} kg lifted`}</span></div>`}
    <div class="row line"><span class="time">${clock((Date.now() - w.start) / 1000)}</span><div class="steps">${Array.from({ length: n }, (_, i) => `<i><u style="width:${Math.max(0, Math.min(1, q * n - i)) * 100}%;background:${P[S.set.who][i]?.glow || glow}"></u></i>`).join('')}</div></div>`;
}
const LETTER = 'ABCDEFGH';
const FIELDS = { weight: ['w', 'r'], added: ['w', 'r'], assist: ['w', 'r'], reps: ['r'], time: ['d'], dist: ['m', 'd'] };
const HEAD = { w: { weight: 'kg', added: '+ kg', assist: '− kg' }, r: 'Reps', d: 'Time', m: 'km' };
const shown = (s, k) => s?.[k] == null ? '' : k === 'd' ? clock(s.d) : k === 'm' ? round(s.m / 1000) : s[k];
// The set to do next: first one not ticked, in order.
function upNext() { if (ed.mode !== 'live') return ''; for (const [i, e] of ed.w.ex.entries()) { const j = e.sets.findIndex(s => !s.done); if (j >= 0) return `${i},${j}`; } return ''; }
function exCard(e, i) {
  const k = kindOf(e.n), live = ed.mode === 'live', groups = [...new Set(ed.w.ex.map(x => x.ss).filter(x => x != null))], rest = e.rest ?? S.set.rest, f = FIELDS[k], rec = R.by.get(e.n), next = upNext();
  let n = 0;
  return `<section class="card ex ${e.ss != null ? 'ss' : ''}"><div class="row"><button class="row grow name" data-do="info" data-a="${esc(e.n)}">${tile(e.n, e.sets.some(s => s.pr))}<span class="grow">${esc(e.n)}<br><span class="mute small">${rec ? `PR ${setText(rec.allTimePR, k)}` : 'First time'}${e.ss != null ? `, superset ${LETTER[groups.indexOf(e.ss)] || ''}` : ''}</span></span></button>${ed.mode !== 'edit' ? `<button class="restchip" data-do="restMenu" data-a="${i}" aria-label="Rest time">${icon('Timed')}${rest ? clock(rest) : 'Off'}</button>` : ''}<button class="round plain" data-do="exMenu" data-a="${i}" aria-label="Options for ${esc(e.n)}">${icon('dots')}</button></div>
    ${e.note || e.showNote ? `<input class="note" data-e="${i}" data-exnote value="${esc(e.note)}" placeholder="Note" aria-label="Note for ${esc(e.n)}">` : ''}
    <div class="set head2 f${f.length} ${live ? '' : 'nodone'}"><span>Set</span><span>Previous</span>${f.map(x => `<span>${typeof HEAD[x] === 'string' ? HEAD[x] : HEAD[x][k]}</span>`).join('')}${live ? '<span></span>' : ''}</div>
    ${e.sets.map((s, j) => {
      const p = prevFor(e, j), label = s.t === 'w' ? 'W' : s.t === 'd' ? 'D' : s.t === 'f' ? 'F' : ++n; if (s.t === 'd' || s.t === 'f') n++;
      return `<div class="set f${f.length} ${live ? '' : 'nodone'} ${live && s.done ? 'done' : ''} ${s.pr ? 'got' : ''} ${next === `${i},${j}` ? 'next' : ''}" data-row="${i},${j}"><button class="kind ${s.t}" data-do="setMenu" data-a="${i}" data-b="${j}" aria-label="Set ${j + 1}, change type">${label}${s.rpe ? `<br><span style="font-size:11px;font-weight:400">@${s.rpe}</span>` : ''}</button><button class="prev" data-do="usePrev" data-a="${i}" data-b="${j}" ${p ? '' : 'disabled'} aria-label="Use previous">${p ? setText(p, k) : '–'}</button>${f.map(x => `<input class="in ${K && K.e === i && K.s === j && K.k === x ? 'cur' : ''}" inputmode="none" autocomplete="off" data-e="${i}" data-s="${j}" data-k="${x}" value="${shown(s, x)}" placeholder="${shown(p, x)}" aria-label="${{ w: 'Kilograms', r: 'Reps', d: 'Time', m: 'Kilometres' }[x]}, set ${j + 1}">`).join('')}${live ? `<button class="tick" data-do="tick" data-a="${i}" data-b="${j}" aria-pressed="${!!s.done}" aria-label="Set ${j + 1} done">${icon('check')}</button>` : ''}</div>`;
    }).join('')}
    <button class="addset" data-do="addSet" data-a="${i}">${icon('plus')}Add set</button></section>`;
}
/* Number pad: big keys, quick steps, and Next, which ticks the set and moves on. */
const STEP = { w: 2.5, r: 1, d: 5, m: 100 };
function padHTML() {
  const e = ed.w.ex[K.e], k = kindOf(e.n), key = (a, t, c = '', l = '') => `<button class="${c}" data-do="key" data-a="${a}" ${l ? `aria-label="${l}"` : ''}>${t}</button>`, last = FIELDS[k].at(-1) === K.k;
  return `<div class="pad"><div class="row padtop"><b class="grow">${esc(e.n.replace(/ \(.*/, ''))}, set ${K.s + 1}</b>${K.k === 'w' && kinds.get(e.n)?.q === 'Barbell' ? `<button class="mini" data-do="plates" data-a="${K.e}">Plates</button>` : ''}<button class="mini" data-do="setMenu" data-a="${K.e}" data-b="${K.s}">Type, RPE</button><button class="round plain" data-do="hidePad" aria-label="Hide keypad">${icon('down')}</button></div>
    <div class="keys">${key(1, 1)}${key(2, 2)}${key(3, 3)}${key('+', `+${{ w: 2.5, r: 1, d: '5 s', m: '0.1' }[K.k]}`, 'side')}${key(4, 4)}${key(5, 5)}${key(6, 6)}${key('-', `−${{ w: 2.5, r: 1, d: '5 s', m: '0.1' }[K.k]}`, 'side')}${key(7, 7)}${key(8, 8)}${key(9, 9)}${key('del', icon('back'), 'side', 'Delete')}${key('.', K.k === 'd' ? '00' : '.')}${key(0, 0)}${key('next', last && ed.mode === 'live' ? `${icon('check')}Done` : 'Next', 'next')}</div></div>`;
}
const field = () => editor.querySelector(`[data-e="${K.e}"][data-s="${K.s}"][data-k="${K.k}"]`);
function showField() { const el = field(), box = editor.querySelector('.scroll'), pad = editor.querySelector('.pad'); if (!el || !pad) return; el.classList.add('cur'); const a = el.getBoundingClientRect(), low = pad.getBoundingClientRect().top - 70, high = $('#stage').getBoundingClientRect().bottom + 12; if (a.bottom > low) box.scrollTop += a.bottom - low; else if (a.top < high) box.scrollTop -= high - a.top; }
function openPad(e, s, k) { const fresh = !K; K = { e, s, k, buf: null }; syncBack(); if (fresh) { editor.classList.add('typing'); editor.insertAdjacentHTML('beforeend', padHTML()); } else editor.querySelector('.pad').outerHTML = padHTML(); editor.querySelectorAll('.cur').forEach(x => x.classList.remove('cur')); showField(); }
function pressKey(a) {
  const s = ed.w.ex[K.e].sets[K.s], k = K.k, p = prevFor(ed.w.ex[K.e], K.s);
  if (a === 'next') return nextField();
  if (a === '+' || a === '-') { const now = s[k] ?? p?.[k] ?? 0; s[k] = round(Math.max(0, now + (a === '+' ? 1 : -1) * STEP[k])); K.buf = null; }
  else {
    let b = K.buf ?? ''; // the first key replaces what was there
    if (a === 'del') b = (K.buf ?? String(k === 'd' ? (s.d == null ? '' : clock(s.d).replace(/:/g, '')) : shown(s, k))).slice(0, -1); else if (k === 'd') b = (b + (a === '.' ? '00' : a)).replace(/^0+/, '').slice(0, 6); else if (a === '.') { if (k !== 'r' && !b.includes('.')) b = (b || '0') + '.'; } else if (b.replace('.', '').length < 5) b += a;
    K.buf = b;
    if (b === '') delete s[k]; else if (k === 'd') s.d = +b.slice(0, -4) * 3600 + +b.slice(-4, -2) * 60 + +b.slice(-2); else s[k] = k === 'm' ? parseFloat(b) * 1000 : parseFloat(b);
  }
  field().value = K.buf != null && k !== 'd' ? K.buf : shown(s, k);
  rejudge(K.e, K.s);
  if (ed.mode === 'live') save();
}
function nextField() {
  const e = ed.w.ex[K.e], f = FIELDS[kindOf(e.n)], at = f.indexOf(K.k), { e: i, s: j } = K;
  if (at < f.length - 1) return openPad(i, j, f[at + 1]);
  if (ed.mode === 'live' && !e.sets[j].done && tick(i, j) === false) return;
  const order = ed.w.ex.flatMap((x, a) => x.sets.map((y, b) => [a, b, y])), from = order.findIndex(o => o[0] === i && o[1] === j), to = order.slice(from + 1).find(o => ed.mode !== 'live' || !o[2].done);
  if (to) K = { e: to[0], s: to[1], k: FIELDS[kindOf(ed.w.ex[to[0]].n)][0], buf: null }; else K = null;
  drawEditor();
}
// Undo still works after the workout is hidden.
const putBack = w => { if (ed?.w === w) editEx(); else { save(); draw(true); } };
function removeSet(i, j) { const w = ed.w, e = w.ex[i], [gone] = e.sets.splice(j, 1); K = null; editEx(); toast('Set deleted', () => { e.sets.splice(j, 0, gone); putBack(w); }); }
/* Swipe a set left to delete it. */
let swipe = null;
editor.addEventListener('pointerdown', ev => { const row = ev.target.closest('[data-row]'); swipe = row ? { row, x: ev.clientX, y: ev.clientY, on: false } : null; });
editor.addEventListener('pointermove', ev => { if (!swipe) return; const dx = ev.clientX - swipe.x, dy = ev.clientY - swipe.y; if (!swipe.on && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return swipe = null; if (dx < -14) { if (!swipe.on) { swipe.on = true; swipe.row.classList.add('swiping'); } swipe.row.style.transform = `translateX(${Math.max(-160, dx)}px)`; swipe.row.classList.toggle('far', dx < -90); } });
const endSwipe = ev => { if (!swipe) return; const { row, on, x } = swipe; swipe = null; if (!on) return; row.classList.remove('swiping'); ev.type === 'pointerup' && ev.clientX - x < -90 ? removeSet(...row.dataset.row.split(',').map(Number)) : (row.style.transform = '', row.classList.remove('far')); addEventListener('click', c => { c.stopPropagation(); c.preventDefault(); }, { capture: true, once: true }); setTimeout(() => dispatchEvent(new Event('click')), 60); };
editor.addEventListener('pointerup', endSwipe); editor.addEventListener('pointercancel', endSwipe);
editor.addEventListener('focusin', ev => { const d = ev.target.dataset; if (d?.k) { if (!K || K.e !== +d.e || K.s !== +d.s || K.k !== d.k) openPad(+d.e, +d.s, d.k); } else if (ev.target.matches('input, textarea') && K) { K = null; syncBack(); editor.classList.remove('typing'); editor.querySelector('.pad')?.remove(); editor.querySelectorAll('.cur').forEach(x => x.classList.remove('cur')); } });
editor.addEventListener('click', ev => { const d = ev.target.dataset; if (d?.k && (!K || K.e !== +d.e || K.s !== +d.s || K.k !== d.k)) openPad(+d.e, +d.s, d.k); });
/* Drag to reorder exercises. */
function reorderSheet() { openSheet(`<h2>Reorder exercises</h2><p class="mute small">Drag by the handle.</p><div id="order">${ed.w.ex.map((e, i) => `<div class="item row" data-i="${i}">${tile(e.n)}<b class="grow">${esc(e.n)}</b><button class="round plain grip" aria-label="Move ${esc(e.n)}. Use the arrow keys.">${icon('grip')}</button></div>`).join('')}</div><button class="btn dark wide" style="margin-top:12px" data-do="saveOrder">Done</button>`); }
let drag = null;
sheet.addEventListener('pointerdown', ev => { const g = ev.target.closest('.grip'); if (!g) return; drag = g.closest('.item'); drag.classList.add('held'); g.setPointerCapture(ev.pointerId); });
sheet.addEventListener('pointermove', ev => { if (!drag) return; for (const el of drag.parentNode.children) { if (el === drag) continue; const b = el.getBoundingClientRect(), mid = b.top + b.height / 2, above = drag.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING; if (above && ev.clientY < mid) { el.before(drag); break; } if (!above && ev.clientY > mid) el.after(drag); } });
for (const t of ['pointerup', 'pointercancel']) sheet.addEventListener(t, () => { drag?.classList.remove('held'); drag = null; });
sheet.addEventListener('keydown', ev => { const g = ev.target.closest?.('.grip'), row = g?.closest('.item'); if (!row || !['ArrowUp', 'ArrowDown'].includes(ev.key)) return; ev.preventDefault(); ev.key === 'ArrowUp' ? row.previousElementSibling?.before(row) : row.nextElementSibling?.after(row); g.focus(); });
let sound;
function beep() { try { sound ||= new AudioContext(); [0, .22, .44].forEach(d => { const o = sound.createOscillator(), g = sound.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.18, sound.currentTime + d); g.gain.exponentialRampToValueAtTime(.001, sound.currentTime + d + .18); o.connect(g).connect(sound.destination); o.start(sound.currentTime + d); o.stop(sound.currentTime + d + .2); }); } catch {} navigator.vibrate?.([200, 100, 200]); }
setInterval(() => {
  const a = S.active; if (!a) return;
  if (a.restEnd && Date.now() >= a.restEnd) { const late = Date.now() - a.restEnd > 5000; a.restEnd = null; prShow = null; save(); if (!late) { beep(); toast('Rest over. Next set.'); } }
  const t = clock((Date.now() - a.start) / 1000);
  if (ed?.mode === 'live') { const el = editor.querySelector('.time'); if (el) el.textContent = t; const r = editor.querySelector('.resting .num'); if (r) { const left = a.restEnd ? (a.restEnd - Date.now()) / 1000 : 0; if (left > 0) r.textContent = clock(Math.ceil(left)); else $('#stage').innerHTML = stageHTML(); } }
  else { const el = $('.resume .num'); if (el) el.textContent = t; }
}, 500);
// Compares a set with history plus what is already ticked today.
function verdict(w, e, s) {
  const k = kindOf(e.n), today = w.ex.filter(x => x.n === e.n).flatMap(x => x.sets).filter(x => x.done && x !== s), rec = R.by.get(e.n);
  const month = rec?.monthlyPR[monthKey(Date.now())], join = a => bestOf([...(a ? [a] : []), ...today], k);
  return rec ? judge(s, k, join(rec.allTimePR), join(month)) : null;
}
// A ticked set was changed: its badge must match the new numbers.
function rejudge(i, j) {
  const e = ed.w.ex[i], s = e.sets[j]; if (ed.mode !== 'live' || !s.done) return;
  const v = verdict(ed.w, e, s); if (v === 'pr' || v === 'match') s.pr = v; else delete s.pr;
  prShow = null; editor.querySelector(`[data-row="${i},${j}"]`)?.classList.toggle('got', !!s.pr);
}
function tick(i, j) {
  const w = S.active, e = w.ex[i], s = e.sets[j], k = kindOf(e.n);
  if (s.done) { s.done = false; delete s.pr; prShow = null; save(); return drawEditor(); }
  const p = prevFor(e, j), above = e.sets[j - 1];
  for (const key of { reps: ['r'], time: ['d'], dist: ['m', 'd'] }[k] || ['w', 'r']) s[key] ??= p?.[key] ?? above?.[key];
  if (k === 'weight' || k === 'added') s.w ??= 0;
  if (!counts({ ...s, t: 'n', done: true }, k)) { drawEditor(); toast({ time: 'Add a time first', dist: 'Add a distance or time first' }[k] || 'Add the reps first'); return false; }
  if (k === 'assist' && s.w == null) { drawEditor(); toast('Add the kilos of help first, or 0'); return false; }
  const v = verdict(w, e, s);
  s.done = true; prShow = v ? { v, n: e.n, s: clone(s) } : null;
  if (v === 'pr' || v === 'match') s.pr = v;
  const next = w.ex[i + 1], rest = e.ss != null && next?.ss === e.ss ? 0 : e.rest ?? S.set.rest;
  if (rest) { w.restFor = rest; w.restEnd = Date.now() + rest * 1000 + (v ? 2600 : 0); } else w.restEnd = null;
  if (v && rest) { const hold = prShow; w.restHold = Date.now() + 2600; setTimeout(() => { if (S.active === w) { w.restHold = 0; if (ed?.mode === 'live' && prShow === hold) $('#stage').innerHTML = stageHTML(); } }, 2650); }
  save(); drawEditor();
  if (v === 'pr') { navigator.vibrate?.([60, 40, 120]); if (!calm) $$('.wave i').forEach((el, q) => el.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(7)', opacity: 0 }], { duration: 1100, delay: 160 + q * 190, easing: 'cubic-bezier(.23,1,.32,1)' })); }
}
function finish() {
  const a = S.active, ex = a.ex.map(({ showNote, ...e }) => ({ ...e, sets: e.sets.filter(s => s.done).map(({ pr, ...s }) => s) })).filter(e => e.sets.length);
  if (!ex.length) return toast('Tick at least one set first, or discard the workout.');
  const open = a.ex.reduce((n, e) => n + e.sets.filter(s => !s.done).length, 0);
  const done = () => {
    const w = { id: a.id, title: a.title.trim() || 'Workout', start: a.start, day: dayKey(a.start), end: Date.now(), note: a.note, ex, routine: a.routine }, from = S.routines.find(r => r.id === a.routine);
    S.workouts.push(w); S.active = null; prShow = null; refresh(); save(); tab = 'cal'; sub = null; pickDay(dayKey(w.start)); closeEditor(); main.scrollTop = 0;
    const n = prCount(w); toast(n ? `Saved. ${count(n, 'new all-time PR')}.` : 'Workout saved');
    if (from) ask(`Update ${from.title}?`, 'Save today’s exercises, weights and reps into the routine for next time.', 'Update routine', () => { from.ex = asPlan(w.ex); save(); toast('Routine updated'); }, 'Keep as it was');
  };
  open ? ask('Finish workout?', `${count(open, 'set')} not ticked. They will not be saved.`, 'Finish', done) : done();
}
const asPlan = ex => clone(ex).map(e => ({ n: e.n, note: e.note || '', ss: e.ss ?? null, rest: e.rest, sets: e.sets.map(({ done, rpe, pr, ...s }) => ({ ...s, done: false })) }));

/* ---------- Sheets ---------- */
function openSheet(html, tall) { sheet.className = tall ? 'tall' : ''; sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; syncBack(); }
let asked, newer = false;
// Waits until no workout or sheet is open, so it never interrupts a set.
function offerUpdate() { if (!newer || ed || sheet.open) return; newer = false; ask('New version ready', 'Your workouts stay exactly as they are.', 'Update now', () => save().then(() => location.reload()), 'Later'); }
sheet.addEventListener('close', () => { syncBack(); setTimeout(offerUpdate); });
function ask(title, text, yes, then, no = 'Cancel', red) { asked = then; openSheet(`<h2>${esc(title)}</h2><p class="mute" style="margin-top:6px">${esc(text)}</p><div class="acts"><button class="btn well" data-do="close">${no}</button><button class="btn ${red ? 'well red' : 'dark'}" data-do="yes">${yes}</button></div>`); }
const menu = (title, items) => openSheet(`<h2 style="padding-bottom:10px">${esc(title)}</h2>${items.filter(Boolean).map(([t, act, a, b, red]) => `<button class="opt ${red ? 'red' : ''}" data-do="${act}" data-a="${esc(a)}" data-b="${esc(b)}">${t}</button>`).join('')}`);
const pick = { q: '', m: '', e: '', max: 60, got: [], swap: null };
const drawPick = () => openSheet(`<div class="stick top"><div class="row" style="padding-bottom:10px"><h2>${pick.swap == null ? 'Add exercises' : 'Replace with'}</h2><button class="btn well" data-do="newExercise">${icon('plus')}New</button></div><div id="pickfilters">${filters(pick)}</div></div><div id="picklist">${exList(pick, 'choose', pick.got)}</div><div class="stick bottom"><div class="acts" style="margin:0"><button class="btn well" data-do="close">Cancel</button>${pick.swap == null ? `<button class="btn dark" data-do="addPicked" ${pick.got.length ? '' : 'disabled'}>Add ${pick.got.length || ''}</button>` : ''}</div></div>`, true);
let chosen = 0;
function drawPics() {
  const list = P[S.set.who], p = list[chosen = Math.min(chosen, Math.max(0, list.length - 1))], who = S.set.who === 'goku' ? 'Goku' : 'Vegeta';
  openSheet(`<div class="row"><h2>${who} pictures</h2><button class="btn well" data-do="swap" data-a="pics">${S.set.who === 'goku' ? 'Vegeta' : 'Goku'}</button></div><p class="mute small" style="margin-top:6px">They change in this order as you complete your workout. The last one is your PR form.</p>
    <div class="picks">${list.map((x, i) => `<button class="thumb" data-do="choosePic" data-a="${i}" aria-pressed="${i === chosen}" aria-label="Picture ${i + 1}"><img alt="" src="${x.src}"><b>${i + 1}</b>${x.name ? `<span class="cap2">${esc(x.name.replace('Super Saiyan ', ''))}</span>` : ''}</button>`).join('')}<button class="thumb" aria-label="Add pictures" data-do="pickPics">${icon('plus')}</button></div>
    ${p ? `<button class="btn dark wide" style="margin:2px 0 8px" data-do="replacePic">${icon('pic')}Replace ${esc(p.name || 'this picture')}</button>${[['z', 'Zoom', 100, 300], ['x', 'Left or right', 0, 100], ['y', 'Up or down', 0, 100]].map(([k, t, lo, hi]) => `<label class="slide">${t}<input type="range" data-tune="${k}" min="${lo}" max="${hi}" value="${p[k]}"></label>`).join('')}${p.gold && list.length === 1 ? '<button class="btn gold wide" style="margin:4px 0 8px" data-do="forms">Make his 5 forms from this picture</button>' : ''}${p.cutSrc ? `<label class="slide">Clear the background<input type="checkbox" data-tune="cut" style="flex:none;width:24px;height:24px" ${p.cut ? 'checked' : ''}></label>` : ''}
    <div class="acts"><button class="btn well" data-do="movePic" data-a="-1" ${chosen ? '' : 'disabled'}>Earlier</button><button class="btn well" data-do="movePic" data-a="1" ${chosen < list.length - 1 ? '' : 'disabled'}>Later</button><button class="btn well red" data-do="dropPic">Remove</button></div>` : ''}
    <label class="slide" style="margin-top:8px">Fill with colour from black and white<input type="checkbox" data-tune="bw" style="flex:none;width:24px;height:24px" ${S.set.bw ? 'checked' : ''}></label><button class="btn dark wide" style="margin-top:12px" data-do="close">Done</button>`);
}
const settingsSheet = () => openSheet(`<h2>Settings</h2><label class="field">Rest between sets<select data-set="rest">${[0, 30, 45, 60, 90, 120, 150, 180, 240, 300].map(s => `<option value="${s}" ${s === S.set.rest ? 'selected' : ''}>${s ? clock(s) : 'Off'}</option>`).join('')}</select></label>
  <label class="field">Barbell weight, kg<input class="in" inputmode="decimal" data-set="bar" value="${S.set.bar}"></label>
  <label class="field">Workouts a week you aim for<select data-set="goal">${[1, 2, 3, 4, 5, 6, 7].map(n => `<option ${n === S.set.goal ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <div style="margin-top:16px"><button class="opt" data-do="pics">Pictures</button>${P.body ? '<button class="opt" data-do="dropBody">Remove body map pictures</button>' : ''}<button class="opt" data-do="login">Log in to load saved data</button><button class="opt" data-do="export">Back up to a file</button><button class="opt" data-do="import">Import a backup or Hevy file</button></div><p class="mute small" style="padding-top:10px">Everything is stored only in this browser. Back up now and then: clearing browser data or losing the phone deletes it.</p><p class="mute small" id="version"></p><button class="btn dark wide" style="margin-top:12px" data-do="close">Done</button>`);

/* ---------- Files ---------- */
function exportFile() {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'saiyan-log', version: 1, state: { ...S, active: null }, pics: P, shots: X })], { type: 'application/json' }));
  a.download = `saiyan-log-${dayKey(Date.now())}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Backup saved to your downloads');
}
function takeIn(text) {
  let more = [], extra = null;
  if (text.trimStart().startsWith('{')) { const j = JSON.parse(text); if (j.app === 'saiyan-log' && Array.isArray(j.state?.workouts)) { extra = j; more = j.state.workouts; } else if (Array.isArray(j.workouts)) more = j.workouts.map(fromHevyAPI); else throw new Error('This file is not a backup or a Hevy export.'); }
  else more = fromHevyCSV(text);
  if (!more.every(soundWorkout) || !(extra?.state.routines || []).every(r => r && soundEx(r.ex)) || !(extra?.state.custom || []).every(c => c && typeof c.n === 'string')) throw new Error('Some of this file is damaged, so nothing was imported.');
  if (extra?.pics?.body && !soundBody(extra.pics.body)) throw new Error('The body pictures in this file are damaged, so nothing was imported.');
  for (const w of more) w.day ||= dayKey(w.start);
  const empty = !S.workouts.length, { all, added } = mergeWorkouts(S.workouts, more);
  S.workouts = all;
  if (extra) {
    for (const r of extra.state.routines || []) if (!S.routines.some(x => x.id === r.id)) S.routines.push(r);
    for (const c of extra.state.custom || []) if (!allEx().some(x => x.n === c.n)) S.custom.push(c);
    for (const m of extra.state.measures || []) if (!S.measures.some(x => x.at === m.at)) S.measures.push(m);
    for (const who of ['goku', 'vegeta']) if (!P[who].length) P[who] = extra.pics?.[who] || [];
    if (extra.pics?.body) P.body = extra.pics.body;
    for (const x of extra.shots || []) if (!X.some(y => y.at === x.at)) X.push(x);
    if (!S.plan && extra.state.plan) S.plan = extra.state.plan;
    if (!S.wish && extra.state.wish) S.wish = extra.state.wish;
    if (empty) S.set = { ...S.set, ...extra.state.set }; // a new phone takes your settings; a phone in use keeps its own
    savePics(); saveShots();
  }
  refresh(); save(); return added;
}
// The saved data online is locked: 16 bytes salt, 12 bytes iv, then AES-GCM. The password never leaves the phone.
async function unlock(buf, password) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.toLowerCase().replace(/[^a-z0-9]/g, '')), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: buf.slice(0, 16), iterations: 600000 }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(16, 28) }, key, buf.slice(28)));
}
const loginSheet = () => openSheet(`<h2>Log in</h2><p class="mute small" style="margin-top:6px">Loads your saved workouts, routine and pictures onto this phone. You only do this once.</p><form id="login"><label class="field">Password<input class="in" id="pass" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" required></label><p class="small" id="loginsays" role="alert" style="min-height:20px;margin:8px 0"></p><div class="acts"><button type="button" class="btn well" data-do="close">Not now</button><button class="btn dark">Log in</button></div></form>`);
document.addEventListener('submit', async e => {
  if (e.target.id !== 'login') return;
  e.preventDefault();
  const says = $('#loginsays'), go = e.target.querySelector('.dark'); go.disabled = true; says.textContent = 'Loading your data…';
  try {
    const res = await fetch('vault.bin', { cache: 'no-store' }).catch(() => { throw new Error('No internet. Connect and try again.'); });
    if (!res.ok) throw new Error('There is no saved data online any more. Import a backup file from Settings instead.');
    const n = takeIn(await unlock(await res.arrayBuffer(), $('#pass').value));
    lastPic = {}; sheet.close(); draw(); toast(n ? `${count(n, 'workout')} loaded` : 'Your data is already on this phone');
  } catch (err) { says.textContent = err.name === 'OperationError' ? 'That password is not right. Check it and try again.' : err.message; go.disabled = false; }
});
let fileFor = '';
$('#file').addEventListener('change', async e => {
  const files = [...e.target.files]; e.target.value = '';
  if (!files.length) return;
  try {
    if (fileFor === 'pics') { for (const f of files) await addPicture(f); chosen = P[S.set.who].length - 1; await savePics(); lastPic = {}; draw(); drawPics(); if (ed) drawEditor(); }
    else if (fileFor === 'shot') { await addShot(files[0]); await saveShots(); draw(true); }
    else if (fileFor === 'replace') { const l = P[S.set.who], old = l[chosen]; await addPicture(files[0]); const fresh = l.pop(); l[chosen] = { ...fresh, gold: false, form: old.form, name: old.name, glow: old.glow }; await savePics(); lastPic = {}; draw(); drawPics(); if (ed) drawEditor(); toast(old.name ? `${old.name} replaced` : 'Picture replaced'); }
    else { const had = P.body, n = takeIn(await files[0].text()); sheet.close(); draw(); toast(n ? `${count(n, 'workout')} added` : P.body !== had ? 'Body map pictures added' : 'Everything in that file is already here'); }
  } catch (err) { toast(fileFor !== 'data' ? 'That file could not be opened as a picture. Try a JPG or PNG.' : err instanceof SyntaxError ? 'That file could not be read.' : err.message); }
});
const choose = (what, accept, many) => { fileFor = what; const f = $('#file'); f.accept = accept; f.multiple = !!many; f.click(); };

/* ---------- The phone's back button ---------- */
// One history entry for each thing on top of the home page: a page, the workout editor, the keypad, a sheet.
// Back closes a keypad or sheet, takes any page home, and leaves the app only from home.
const layers = () => (tab !== 'cal' || sub ? 1 : 0) + (ed ? 1 : 0) + (K ? 1 : 0) + (sheet.open ? 1 : 0), depth = () => history.state?.n || 0;
let backTimer, undoing = false;
function syncBack() {
  clearTimeout(backTimer);
  backTimer = setTimeout(() => {
    if (undoing) return;
    const want = layers(); let n = depth();
    if (n > want) { undoing = true; history.go(want - n); } else while (n < want) history.pushState({ n: ++n }, '');
  });
}
function goHome() { tab = 'cal'; sub = null; cameFrom = null; pickDay(dayKey(Date.now())); ed ? closeEditor() : draw(); }
addEventListener('popstate', () => {
  if (undoing) undoing = false; // our own tidying up, not a press
  else if (sheet.open) sheet.close();
  else if (K) { K = null; drawEditor(); }
  else if (ed && ed.mode !== 'live') ON.cancelEdit(); // asks before losing changes
  else if (ed || tab !== 'cal' || sub) goHome();
  syncBack();
});

/* ---------- Drawing and taps ---------- */
function draw(keep) {
  const y = main.scrollTop;
  app.classList.toggle('vegeta', S.set.who === 'vegeta'); app.classList.toggle('has-active', !!S.active);
  charts = 0; mapLists.length = 0;
  main.innerHTML = sub?.page ? PAGES[sub.page]() : sub ? detailView(sub) : { cal: calendarView, train: trainView, ex: exercisesView, stats: statsView }[tab]();
  $('.tabs').innerHTML = [['cal', 'cal', 'Calendar'], ['train', 'lift', 'Train'], ['ex', 'list', 'Exercises'], ['stats', 'chart', 'Stats']].map(([id, i, t]) => `<button data-do="tab" data-a="${id}" aria-label="${t}" ${id === tab ? 'aria-current="page"' : ''}>${id === 'cal' ? CALICON : icon(i)}<span>${t}</span></button>`).join('');
  $('.resume').hidden = !S.active; if (S.active) $('.resume').innerHTML = `<span>${esc(S.active.title) || 'Workout'}</span><span class="num">${clock((Date.now() - S.active.start) / 1000)}</span>`;
  main.scrollTop = keep ? y : 0; syncBack();
}
function relist() { const f = sheet.open ? pick : find; $(sheet.open ? '#picklist' : '#exlist').innerHTML = exList(f, sheet.open ? 'choose' : 'detail', sheet.open ? pick.got : []); }
const byId = (list, id) => list.find(x => x.id === id);
const editEx = () => { if (ed.mode === 'live') save(); drawEditor(); };
let cameFrom = null; // the statistics page an exercise was opened from
const ON = {
  tab: a => { tab = a; sub = null; draw(); }, back: () => { const from = sub?.page ? null : cameFrom; sub = from; cameFrom = null; draw(); if (from || tab === 'ex') main.scrollTop = find.y || 0; },
  day: a => { cal.day = a; draw(true); }, expand: () => { cal.open = !cal.open; draw(true); },
  month: a => { const d = new Date(cal.y, cal.m + +a, 1); cal.y = d.getFullYear(); cal.m = d.getMonth(); cal.open = true; draw(true); },
  goto: a => { pickDay(a); tab = 'cal'; sub = null; draw(); },
  swap: a => { S.set.who = S.set.who === 'goku' ? 'vegeta' : 'goku'; lastPic = {}; chosen = 0; save(); draw(true); if (ed) drawEditor(); if (a === 'pics') drawPics(); },
  detail: a => { find.y = main.scrollTop; cameFrom = sub?.page ? sub : null; sub = a; draw(); }, metric: a => { metric = a; draw(true); }, range: a => { range = +a; draw(true); },
  info: a => infoSheet(a), backPick: () => drawPick(), undo: () => { const f = undo; toast('Restored'); f?.(); },
  chip: (k, v) => { const f = sheet.open ? pick : find, box = $(sheet.open ? '#pickfilters' : '#exfilters'), at = [...box.querySelectorAll('.chips')].map(c => c.scrollLeft); f[k] = v; f.max = 60; box.innerHTML = filters(f); box.querySelectorAll('.chips').forEach((c, i) => c.scrollLeft = at[i]); relist(); },
  clearFind: () => { const f = sheet.open ? pick : find, box = $(sheet.open ? '#pickfilters' : '#exfilters'); f.q = ''; box.innerHTML = filters(f); box.querySelector('input').focus(); relist(); },
  key: a => pressKey(a), hidePad: () => { K = null; drawEditor(); }, reorder: () => reorderSheet(), saveOrder: () => { const l = ed.w.ex; ed.w.ex = [...$('#order').children].map(x => l[x.dataset.i]); if (ed.mode === 'live') S.active.ex = ed.w.ex; sheet.close(); editEx(); }, noteEx: a => { ed.w.ex[a].showNote = true; sheet.close(); editEx(); editor.querySelector(`[data-exnote][data-e="${a}"]`)?.focus(); },
  forms: async () => { toast('Making his forms…'); await makeForms(chosen); chosen = 0; picsChanged(); toast('Five forms ready'); },
  routine: a => { const r = byId(S.routines, a); openSheet(`<h2>${esc(r.title)}</h2><p class="mute small" style="margin:4px 0 8px">${facts(r)}</p>${planRows(r.ex)}<div class="acts"><button class="btn well" data-do="editRoutine" data-a="${a}">Edit</button><button class="btn dark" data-do="startRoutine" data-a="${a}">Start</button></div>`); },
  template: a => { const [t, about, ex] = TEMPLATES[a]; openSheet(`<h2>${t}</h2><p class="mute small" style="margin:4px 0 8px">${about}. Three sets each; weights come from your history.</p>${planRows(ex.map(n => ({ n, sets: [{}, {}, {}] })))}<div class="acts"><button class="btn well" data-do="keepTemplate" data-a="${a}">Save to my routines</button><button class="btn dark" data-do="runTemplate" data-a="${a}">Start now</button></div>`); },
  keepTemplate: a => { const [t, , ex] = TEMPLATES[a]; S.routines.push({ id: uid(), title: t, folder: '', ex: ex.map(n => ({ n, note: '', ss: null, sets: [blank(), blank(), blank()] })) }); save(); sheet.close(); draw(true); toast(`${t} added to your routines`); },
  runTemplate: a => { const [t, , ex] = TEMPLATES[a]; sheet.close(); if (S.active) toast('Finish the current workout first'); begin(t, ex.map(n => ({ n, note: '', ss: null, sets: [blank(), blank(), blank()] }))); },
  balls: a => { if (+a < 7) return openSheet(`<h2>${a} of 7 Dragon Balls</h2><p class="mute" style="margin:6px 0 14px">Set an all-time PR and that day earns one. Find seven in a month to make a wish.</p><div class="seven">${[1, 2, 3, 4, 5, 6, 7].map(n => `<span class="${n <= a ? '' : 'off'}">${ball(n)}</span>`).join('')}</div><button class="btn dark wide" style="margin-top:16px" data-do="close">Keep training</button>`); const goals = [...R.by].filter(([, r]) => ['weight', 'added'].includes(r.kind)).sort((x, y) => y[1].sessions.length - x[1].sessions.length).slice(0, 8); openSheet(`<div class="seven">${[1, 2, 3, 4, 5, 6, 7].map(ball).join('')}</div><div class="wishhead">${title('Make a wish')}</div><p class="mute small">Pick your next goal. It stays on your calendar until you reach it.</p>${goals.map(([n, r]) => `<button class="item row" data-do="wish" data-a="${esc(n)}">${tile(n)}<b class="grow">${esc(n)}</b><b>${setText({ w: r.allTimePR.w, r: r.allTimePR.r + 1 }, r.kind)}</b></button>`).join('')}`); },
  wish: a => { const p = R.by.get(a).allTimePR; S.wish = { n: a, w: p.w, r: p.r + 1 }; save(); sheet.close(); draw(true); toast('Your wish has been heard'); },
  startPick: () => S.routines.length ? menu('Start workout', [['Empty workout', 'startEmpty'], ...S.routines.map(r => [esc(r.title), 'startRoutine', r.id])]) : ON.startEmpty(),
  startEmpty: () => { sheet.close(); begin(['Night', 'Morning', 'Afternoon', 'Evening'][Math.floor(new Date().getHours() / 6)] + ' workout', []); },
  startRoutine: a => { sheet.close(); const r = byId(S.routines, a); if (S.active) toast('Finish the current workout first'); begin(r.title, asPlan(r.ex), r.id); },
  open: () => openEditor(), hide: () => closeEditor(), finish,
  discard: () => ask('Discard workout?', 'Every set in this workout will be lost.', 'Discard', () => { S.active = null; save(); closeEditor(); }, 'Keep going', true),
  workoutMenu: a => menu(byId(S.workouts, a).title, [['Do it again', 'repeat', a], ['Edit', 'editWorkout', a], ['Save as a routine', 'toRoutine', a], ['Share as a picture', 'share', a], ['Copy as text', 'copy', a], ['Delete', 'dropWorkout', a, '', true]]),
  repeat: a => { sheet.close(); const w = byId(S.workouts, a); if (S.active) toast('Finish the current workout first'); begin(w.title, asPlan(w.ex)); },
  editWorkout: a => { sheet.close(); ed = { mode: 'edit', w: clone(byId(S.workouts, a)) }; drawEditor(true); },
  toRoutine: a => { sheet.close(); const w = byId(S.workouts, a); ed = { mode: 'routine', w: { id: uid(), title: w.title, folder: '', ex: asPlan(w.ex) } }; drawEditor(true); },
  copy: async a => { const w = byId(S.workouts, a), t = `${w.title}, ${dayText(w.start)}\n` + w.ex.map(e => `${e.n}: ${e.sets.map(s => setText(s, kindOf(e.n))).join(', ')}`).join('\n'); sheet.close(); try { await navigator.clipboard.writeText(t); toast('Copied'); } catch { toast('Copying is blocked in this browser'); } },
  dropWorkout: a => ask('Delete workout?', 'This also removes any PRs it set. It cannot be undone.', 'Delete', () => { S.workouts = S.workouts.filter(w => w.id !== a); refresh(); save(); draw(true); toast('Workout deleted'); }, 'Cancel', true),
  newRoutine: () => { ed = { mode: 'routine', w: { id: uid(), title: '', folder: '', ex: [] } }; drawEditor(true); },
  routineMenu: a => menu(byId(S.routines, a).title, [['Edit', 'editRoutine', a], ['Duplicate', 'copyRoutine', a], ['Move up', 'upRoutine', a], ['Delete', 'dropRoutine', a, '', true]]),
  editRoutine: a => { sheet.close(); ed = { mode: 'routine', w: clone(byId(S.routines, a)) }; drawEditor(true); },
  copyRoutine: a => { const r = clone(byId(S.routines, a)); r.id = uid(); r.title += ' copy'; S.routines.push(r); save(); sheet.close(); draw(true); },
  upRoutine: a => { const i = S.routines.findIndex(r => r.id === a), f = S.routines[i].folder || ''; let j = i - 1; while (j >= 0 && (S.routines[j].folder || '') !== f) j--; if (j >= 0) [S.routines[i], S.routines[j]] = [S.routines[j], S.routines[i]]; save(); sheet.close(); draw(true); },
  dropRoutine: a => ask('Delete routine?', 'Workouts you did with it stay in your history.', 'Delete', () => { S.routines = S.routines.filter(r => r.id !== a); save(); draw(true); }, 'Cancel', true),
  cancelEdit: () => ask('Leave without saving?', 'Your changes will be lost.', 'Leave', closeEditor, 'Keep editing', true),
  saveEdit: () => {
    const { mode, w } = ed; w.title = w.title.trim();
    if (!w.ex.length) return toast('Add at least one exercise first');
    if (mode === 'routine') { if (!w.title) return toast('Give the routine a name first'); w.folder = (w.folder || '').trim(); const i = S.routines.findIndex(r => r.id === w.id); i < 0 ? S.routines.push(w) : S.routines[i] = w; tab = 'train'; }
    else { w.ex = w.ex.map(e => ({ ...e, sets: e.sets.filter(s => counts({ ...s, t: 'n', done: true }, kindOf(e.n))).map(s => ({ ...s, done: true })) })).filter(e => e.sets.length); if (!w.ex.length) return toast('Fill in at least one set first'); w.title ||= 'Workout'; const i = S.workouts.findIndex(x => x.id === w.id); i < 0 ? S.workouts.push(w) : S.workouts[i] = w; refresh(); pickDay(dayOf(w)); }
    save(); closeEditor(); toast('Saved');
  },
  addEx: () => { Object.assign(pick, { q: '', m: '', e: '', max: 60, got: [], swap: null }); drawPick(); },
  choose: a => { if (pick.swap != null) { const e = ed.w.ex[pick.swap]; Object.assign(e, { n: a, sets: e.sets.map(s => ({ t: s.t, done: false })) }); sheet.close(); return editEx(); } const i = pick.got.indexOf(a); i < 0 ? pick.got.push(a) : pick.got.splice(i, 1); relist(); const add = sheet.querySelector('[data-do=addPicked]'); add.disabled = !pick.got.length; add.textContent = `Add ${pick.got.length || ''}`; },
  addPicked: () => { ed.w.ex.push(...pick.got.map(newEx)); sheet.close(); editEx(); }, moreEx: () => { (sheet.open ? pick : find).max += 100; relist(); },
  exMenu: a => { const i = +a, e = ed.w.ex[i], next = ed.w.ex[i + 1], k = kindOf(e.n); menu(e.n, [k === 'weight' && ['Add warm-up sets', 'warm', a], kinds.get(e.n)?.q === 'Barbell' && ['Plates for each side', 'plates', a], ['Add a note', 'noteEx', a], ['Replace', 'swapEx', a], ed.w.ex.length > 1 && ['Reorder exercises', 'reorder'], next && ['Superset with ' + esc(next.n), 'pairEx', a], e.ss != null && ['Leave superset', 'unpairEx', a], ['Remove', 'dropEx', a, '', true]]); },
  warm: a => { const e = ed.w.ex[a], top = Math.max(0, ...e.sets.map(s => s.w || 0), ...(e.sets.some(s => s.w) ? [] : lastSets(e.n).map(s => s.w || 0))); sheet.close(); const add = warmups(top); if (!add.length) return toast('Enter your working weight first'); e.sets = [...add, ...e.sets.filter(s => s.t !== 'w')]; editEx(); },
  plates: a => { const e = ed.w.ex[a], top = Math.max(0, ...e.sets.map(s => s.w || 0)) || Math.max(0, ...lastSets(e.n).map(s => s.w || 0)), rows = [...new Set([...e.sets.map(s => s.w).filter(Boolean), top].filter(Boolean))].sort((x, y) => y - x); openSheet(`<h2>Plates for each side</h2><p class="mute small">With a ${S.set.bar} kg bar. Change it in Settings.</p>${rows.map(w => { const p = plates(w, S.set.bar); return `<div class="item row"><span class="num" style="font-size:25px;font-weight:500">${w} kg</span><b>${p.light ? 'Lighter than the bar' : p.out.join(' + ') || 'Empty bar'}${p.left ? `, ${p.left} short` : ''}</b></div>`; }).join('') || '<p class="empty">Enter a weight first.</p>'}<button class="btn dark wide" style="margin-top:12px" data-do="close">Done</button>`); },
  swapEx: a => { Object.assign(pick, { q: '', m: kinds.get(ed.w.ex[a].n)?.m || '', e: '', max: 60, got: [], swap: +a }); drawPick(); },
  pairEx: a => { const x = ed.w.ex[a], y = ed.w.ex[+a + 1], id = x.ss ?? y.ss ?? uid(); x.ss = y.ss = id; sheet.close(); editEx(); },
  unpairEx: a => { const id = ed.w.ex[a].ss; ed.w.ex[a].ss = null; const rest = ed.w.ex.filter(e => e.ss === id); if (rest.length < 2) rest.forEach(e => e.ss = null); sheet.close(); editEx(); },
  dropEx: a => { const w = ed.w, [gone] = w.ex.splice(a, 1); K = null; sheet.close(); editEx(); toast('Exercise removed', () => { w.ex.splice(a, 0, gone); putBack(w); }); },
  restMenu: a => menu('Rest after each set', [0, 30, 60, 90, 120, 150, 180, 240, 300].map(s => [s ? clock(s) : 'Off', 'setRest', a, s])), setRest: (a, b) => { ed.w.ex[a].rest = +b; sheet.close(); editEx(); },
  addSet: a => { const e = ed.w.ex[a], l = e.sets.at(-1); e.sets.push(l ? { ...blank(0, l), t: l.t === 'w' ? 'n' : l.t } : blank()); editEx(); },
  setMenu: (a, b) => { const s = ed.w.ex[a].sets[b]; openSheet(`<h2>Set ${+b + 1}</h2>${[['n', 'Normal'], ['w', 'Warm-up, not counted'], ['d', 'Drop set'], ['f', 'To failure']].map(([t, n]) => `<button class="opt" data-do="setType" data-a="${a}" data-b="${b}" data-c="${t}">${n}<span class="grow"></span>${(s.t || 'n') === t ? icon('check') : ''}</button>`).join('')}<label class="field">Effort (RPE)<select data-rpe="${a},${b}"><option value="">Not set</option>${[6, 7, 7.5, 8, 8.5, 9, 9.5, 10].map(v => `<option ${s.rpe === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label><button class="opt red" style="margin-top:12px" data-do="dropSet" data-a="${a}" data-b="${b}">Delete set</button>`); },
  setType: (a, b, c) => { ed.w.ex[a].sets[b].t = c; rejudge(+a, +b); sheet.close(); editEx(); }, dropSet: (a, b) => { sheet.close(); removeSet(+a, +b); },
  usePrev: (a, b) => { const e = ed.w.ex[a], p = prevFor(e, +b); for (const k of ['w', 'r', 'd', 'm']) if (p[k] != null) e.sets[b][k] = p[k]; editEx(); },
  tick: (a, b) => tick(+a, +b), rest: a => { const w = S.active; if (a === 'skip') w.restEnd = null; else { w.restEnd = Math.max(Date.now() + 1000, w.restEnd + a * 1000); w.restFor = Math.max(w.restFor, (w.restEnd - Date.now()) / 1000); } prShow = null; w.restHold = 0; save(); $('#stage').innerHTML = stageHTML(); },
  newExercise: () => openSheet(`<h2>New exercise</h2><label class="field">Name<input class="in" id="nx-n" value="${esc(sheet.open ? pick.q : find.q)}"></label><label class="field">Muscle<select id="nx-m">${Object.keys(LIBRARY).map(m => `<option>${m}</option>`).join('')}</select></label><label class="field">Equipment<select id="nx-q">${[...new Set(Object.values(EQUIPMENT))].filter(v => !['Weighted', 'Assisted', 'Timed', 'Cardio'].includes(v)).concat('Other').map(m => `<option>${m}</option>`).join('')}</select></label><label class="field">What you record<select id="nx-k"><option value="weight">Weight and reps</option><option value="reps">Reps only</option><option value="added">Added weight and reps</option><option value="assist">Assistance and reps</option><option value="time">Time</option><option value="dist">Distance and time</option></select></label><div class="acts"><button class="btn well" data-do="close">Cancel</button><button class="btn dark" data-do="saveExercise">Create</button></div>`),
  saveExercise: () => { const n = $('#nx-n').value.trim(); if (!n) return toast('Give it a name first'); if (allEx().some(e => e.n.toLowerCase() === n.toLowerCase())) return toast('An exercise with that name already exists'); S.custom.push({ n, m: $('#nx-m').value, q: $('#nx-q').value, k: $('#nx-k').value }); refresh(); save(); if (ed) { if (pick.swap != null) return ON.choose(n); ed.w.ex.push(newEx(n)); sheet.close(); editEx(); } else { sheet.close(); sub = n; draw(); } },
  dropExercise: a => R.by.has(a) ? toast('This exercise has history, so it stays in your list.') : ask('Delete exercise?', 'It will leave your list.', 'Delete', () => { S.custom = S.custom.filter(e => e.n !== a); for (const r of S.routines) r.ex = r.ex.filter(e => e.n !== a); sub = null; refresh(); save(); draw(); }, 'Cancel', true),
  dropMeasure: a => { S.measures = S.measures.filter(m => m.at !== +a); save(); draw(true); },
  pics: () => { chosen = 0; drawPics(); }, pickPics: () => choose('pics', 'image/*', true), replacePic: () => choose('replace', 'image/*'), choosePic: a => { chosen = +a; drawPics(); }, dropPic: () => { P[S.set.who].splice(chosen, 1); picsChanged(); },
  movePic: a => { const l = P[S.set.who], j = chosen + +a; [l[chosen], l[j]] = [l[j], l[chosen]]; chosen = j; picsChanged(); },
  settings: () => { settingsSheet(); globalThis.caches?.keys().then(k => { const v = k.find(x => x.startsWith('saiyan-')), el = $('#version'); if (v && el) el.textContent = 'App version ' + v.slice(7); }).catch(() => {}); }, login: loginSheet, export: exportFile, import: () => choose('data', ''), close: () => sheet.close(), yes: () => { sheet.close(); asked(); },
};
Object.assign(ON, MORE);
function picsChanged() { savePics(); lastPic = {}; drawPics(); draw(true); if (ed) drawEditor(); }
document.addEventListener('click', e => { if (e.target === sheet) return sheet.close(); const b = e.target.closest('[data-do]'); if (b && !b.disabled) ON[b.dataset.do]?.(b.dataset.a, b.dataset.b, b.dataset.c); });
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.find) { const f = sheet.open ? pick : find; f[d.find] = t.value; f.max = 60; relist(); }
  else if (d.k) { const s = ed.w.ex[d.e].sets[d.s], raw = t.value.trim().replace(',', '.'), v = d.k === 'd' ? seconds(raw) : parseFloat(raw); if (raw === '' || !Number.isFinite(v) || v < 0) delete s[d.k]; else s[d.k] = d.k === 'm' ? v * 1000 : d.k === 'r' ? Math.floor(v) : v; rejudge(+d.e, +d.s); if (ed.mode === 'live') save(); }
  else if ('exnote' in d) { ed.w.ex[d.e].note = t.value; if (ed.mode === 'live') save(); }
  else if (d.top) { const w = ed.w; if (d.top === 'start') { const v = Date.parse(t.value), len = w.end - w.start; if (v) { w.start = v; w.day = dayKey(v); w.end = v + len; } } else if (d.top === 'mins') { const v = parseFloat(t.value); if (v > 0) w.end = w.start + v * 6e4; } else w[d.top] = t.value; if (ed.mode === 'live') save(); }
  else if (d.tune && t.type === 'range') P[S.set.who][chosen][d.tune] = +t.value;
});
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.tune === 'bw') { S.set.bw = t.checked; save(); picsChanged(); } else if (d.tune === 'cut') { const p = P[S.set.who][chosen]; p.cut = t.checked; p.src = p.cut ? p.cutSrc : p.plain; picsChanged(); } else if (d.tune) picsChanged();
  else if (d.set) { const v = parseFloat(t.value.replace(',', '.')); if (v >= 0) { S.set[d.set] = v; save(); } }
  else if (d.rpe) { const [a, b] = d.rpe.split(','), s = ed.w.ex[a].sets[b]; if (t.value) s.rpe = +t.value; else delete s.rpe; sheet.close(); editEx(); }
});
document.addEventListener('visibilitychange', () => {
  // Switching back to an open app is not a page load, so the browser would never look for a new version.
  if (document.visibilityState === 'visible') navigator.serviceWorker?.getRegistration().then(r => r?.update()).catch(() => {});
  if (document.visibilityState === 'visible' && ed?.mode === 'live') navigator.wakeLock?.request('screen').then(l => wake = l).catch(() => {}); });

(async () => {
  const read = () => Promise.all([load('state'), load('pics'), load('shots')]);
  try { const [s, p, x] = await read().catch(() => new Promise(r => setTimeout(r, 400)).then(read)); X = x || []; if (s) { S = { ...clone(EMPTY), ...s, set: { ...EMPTY.set, ...s.set } }; rev = s.rev || 0; delete S.rev; if (!s.set?.v) S.set.bw = false; } if (p) P = { goku: [], vegeta: [], ...p }; } catch { blocked = true; failed(); }
  // A damaged workout is set aside, not deleted, so the app always opens.
  const hurt = S.workouts.filter(w => !soundWorkout(w)); if (hurt.length) { S.damaged = [...(S.damaged || []), ...hurt]; S.workouts = S.workouts.filter(soundWorkout); }
  if (S.active && !soundEx(S.active.ex)) S.active = null;
  for (const w of S.workouts) w.day ||= dayKey(w.start);
  refresh(); pickDay(dayKey(Date.now()));
  if (window.SEED && !S.workouts.length) takeIn(JSON.stringify(window.SEED));
  draw(); navigator.storage?.persist?.();
  if (!S.workouts.length && !S.active && !blocked && location.protocol === 'https:') loginSheet();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) { const had = navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { newer = true; offerUpdate(); } }); navigator.serviceWorker.register('sw.js').catch(() => {}); }
})();
