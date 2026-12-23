// Exercise pictures, body map, advanced statistics, body photos, weekly plan and share card. Loaded before app.js.
/* ---------- A fighter on every exercise: colour shows the body part, Goku lifts free weights, Vegeta takes machines and cables ---------- */
const GROUPS = { Chest: ['Chest'], Back: ['Back', 'Traps'], Shoulders: ['Shoulders'], Arms: ['Biceps', 'Triceps', 'Forearms'], Core: ['Abs'], Legs: ['Quads', 'Hamstrings', 'Glutes', 'Adductors', 'Calves'] };
const groupOf = m => Object.keys(GROUPS).find(g => GROUPS[g].includes(m)) || 'Other';
const LOOK = { Chest: ['ssj', 2], Back: ['blue', 4], Shoulders: ['ultra', 5, 'ego'], Arms: ['god', 1], Core: ['base', 3, 'majin'], Legs: ['base', 6], Other: ['ssj', 7] };
const faces = { goku: [], vegeta: [] };
function lookOf(n) {
  const x = kinds.get(n), [form, stars, his] = LOOK[groupOf(x?.m)], who = ['Machine', 'Cable', 'Smith Machine', 'Band', 'Timed', 'Assisted'].includes(x?.q) ? 'vegeta' : 'goku';
  for (const w of [who, who === 'goku' ? 'vegeta' : 'goku']) if (P[w].length) { const i = P[w].findIndex(p => p.form === (w === 'vegeta' && his || form)); return { w, i: i < 0 ? stars % P[w].length : i, stars }; }
  return { stars };
}
const tile = n => { const l = lookOf(n), f = l.w && faces[l.w][l.i]; return f ? `<span class="tile face" style="--g:${P[l.w][l.i].glow || '#ffc83d'}"><img alt="" src="${f}"></span>` : `<span class="tile">${ball(l.stars)}</span>`; };
// Small square crops, made once, so long lists stay quick.
async function makeFaces() {
  for (const who of ['goku', 'vegeta']) { const old = faces[who]; faces[who] = await Promise.all(P[who].map(async p => {
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = p.src; }); // not decode(): it never finishes in a hidden page
      const c = document.createElement('canvas'), side = Math.min(img.width, img.height) * (who === 'goku' ? .78 : .64), x = (img.width - side) * p.x / 100, y = Math.max(0, Math.min(img.height - side, img.height * (who === 'goku' ? .64 : .56) - side * .5));
      c.width = c.height = 144; c.getContext('2d').drawImage(img, x, y, side, side, 0, 0, 144, 144);
      return URL.createObjectURL(await (await fetch(c.toDataURL('image/webp', .85))).blob());
    } catch { return ''; }
  })); setTimeout(() => old.forEach(u => u && URL.revokeObjectURL(u)), 3000); }
}
function banner(n, under) {
  const l = lookOf(n), p = l.w && P[l.w][l.i];
  return `<section class="hero band" style="--glow:${p?.glow || '#ffc83d'}">${p ? `<div class="pic ${p.cut ? '' : 'block'}"><img alt="" src="${p.src}" style="object-position:${p.x}% ${p.y}%"></div>` : `<div class="bandball">${ball(l.stars)}</div>`}<div class="read"><h1>${esc(n)}</h1><p class="mute small">${under}</p></div></section>`;
}

/* ---------- Body map ---------- */
const FRONT = { Traps: 'M55 33L58 37L66 41L56 42Z', Shoulders: 'M68 41Q79 42 81 54Q81 60 76 59Q71 54 66 47Z', Chest: 'M51 44L64 43Q68 50 71 56Q69 65 60 65.500Q53 66 51 62Z', Biceps: 'M72 58Q76 62 80 61Q84 70 81 80Q77 80 74 75Q71 66 72 58Z', Forearms: 'M75 78Q79 83 82.500 82Q88 92 88 104L84 105Q77 92 75 78Z', Abs: 'M51 68L58.500 68L59 75L51 75ZM51 76.500L59 76.500L59 84L51 84ZM51 85.500L59 85.500L59 94L51 94ZM51 95.500L59 95.500L57 106L51 111ZM60.500 68L69 65Q67 78 67 90L60.500 98Z', Quads: 'M58 108Q62 99 68 97Q75 120 69 146Q64 152 60 146Q56 128 58 108ZM56 118Q57 134 59 146Q55 146 54 138Z', Adductors: 'M51 114L57 107Q55 118 54 132Q51 126 51 114Z', Calves: 'M58 156Q55 168 60 184L62 184L62 156ZM67 154Q72 166 66 186L64 186L64 156Z' };
const REAR = { Traps: 'M50.500 32L55 34L66 41L58 50L50.500 68Z', Shoulders: FRONT.Shoulders, Back: 'M59 51L68 48Q72 58 69 70L64 80L58 74L52 68ZM51 71L57 76L62 83L64 92L51 96Z', Triceps: FRONT.Biceps, Forearms: FRONT.Forearms, Glutes: 'M51 99Q62 92 69 99Q74 112 66 116Q56 120 51 114Z', Hamstrings: 'M53 119Q57 121 61 120L62 148L58 148Q53 134 53 119ZM63 120Q67 119 71 115Q73 132 68 148L64 148Z', Calves: 'M58 153Q61 149 63 152L63 178L60 180Q54 166 58 153ZM64.500 152Q67 150 69 154Q72 168 66 181L64.500 178Z' };
const SHAPE = 'M50 27L55.500 27L57 35L68 39.500Q82 41 82.500 56L84.500 78L90 102Q92 112 88 116Q84 116 83.500 106L74 78L71.500 66L68.500 82L69 96Q76 122 70.500 148Q74 166 68 186L69 196L74 201L61 202L59.500 186Q54 168 56.500 150L52.500 134L50 114Z';
const HEAT = ['#dedfdb', '#ffd9a0', '#ffb03b', '#f07a12', '#b83c06'];
function bodyMap(sets) {
  const top = Math.max(...Object.values(sets), 1), tint = m => HEAT[sets[m] ? Math.max(1, Math.ceil(sets[m] / top * 4)) : 0];
  const half = (map, flip) => `<g ${flip ? 'transform="translate(100) scale(-1 1)"' : ''}><path d="${SHAPE}" fill="#c9cac5"/>${Object.entries(map).map(([m, d]) => `<path d="${d}" fill="${tint(m)}"/>`).join('')}</g>`;
  const one = (map, x, face) => `<g transform="translate(${x})">${half(map)}${half(map, 1)}<path d="M42 15Q42 31 50 32Q58 31 58 15Z" fill="${face ? '#e9e9e5' : '#17171b'}"/><path d="M41 20L33 15L39 13L31 5L41 7L39 -5L47 2L53 -8L56 2L65 -3L61 7L70 7L61 14L66 18L59 21L58 14L54 17L51 12L46 17L43 14Z" fill="#17171b"/></g>`;
  const said = Object.entries(sets).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(([m, n]) => `${m} ${n}`).join(', ');
  return `<svg class="bodymap" viewBox="0 -10 220 214" role="img" aria-label="Sets by muscle: ${said || 'none'}">${one(FRONT, 0, 1)}${one(REAR, 120)}</svg><div class="heat small mute"><span>Fewer sets</span>${HEAT.slice(1).map(c => `<i style="background:${c}"></i>`).join('')}<span>More</span></div>`;
}

/* ---------- Statistics ---------- */
const DAY = 864e5, SPANS = [[30, '30 days'], [90, '3 months'], [365, '1 year'], [0, 'All time']], muscleOf = n => kinds.get(n)?.m || 'Other';
let trend = 'vol', span = 90, repAt = null, muscle = 'Chest', bodyWeek = 0, measure = 'kg';
const between = (from, to) => S.workouts.filter(w => w.start >= from && w.start < to);
const mondayOf = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; };
const hours = ms => { const m = Math.round(ms / 6e4); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? m % 60 + ' m' : ''}`.trim(); };
const TREND = { vol: ['Volume', t => t.vol, n => kg(n) + ' kg'], time: ['Time', t => t.time / 6e4, n => hours(n * 6e4)], sets: ['Sets', t => t.sets, n => count(n, 'set')], reps: ['Reps', t => t.reps, n => count(n, 'rep')] };
const seg = (list, now, act) => `<div class="seg" style="margin:10px 0 6px">${list.map(([id, t]) => `<button data-do="${act}" data-a="${id}" aria-pressed="${String(id) === String(now)}">${t}</button>`).join('')}</div>`;
// Columns over time. Tap one to read it.
function bars(list, words) {
  const id = 'c' + charts++, W = 330, gap = W / list.length, hi = Math.max(...list.map(b => b.v), 1), bw = Math.min(26, gap - 3), step = Math.ceil(list.length / 4);
  chartData[id] = { pts: list.map(b => ({ at: b.at, v: b.v, note: words(b.v) })), xy: list.map((b, i) => [i * gap + gap / 2, 0]), unit: '' };
  return `<div class="chart" data-chart="${id}"><svg viewBox="0 0 ${W} 142" role="img" aria-label="${list.length} columns, latest ${words(list.at(-1).v)}, highest ${words(hi)}">${list.map((b, i) => { const h = b.v / hi * 104, x = i * gap + (gap - bw) / 2, r = Math.min(4, h, bw / 2); return `${b.v ? `<path d="M${x} 120v${-(h - r)}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}v${h - r}z" fill="${i === list.length - 1 ? 'var(--hot)' : 'var(--k)'}"/>` : ''}${(list.length - 1 - i) % step === 0 ? `<text x="${Math.min(W - 18, Math.max(18, x + bw / 2))}" y="138" text-anchor="middle">${dayText(b.at, list.long ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' })}</text>` : ''}`; }).join('')}<path d="M0 120.500H${W}" stroke="#b4b0a6"/></svg><div class="tip" hidden></div></div>`;
}
// Weekly columns for short spans, monthly for long ones.
function periods(days) {
  const now = Date.now(), first = Math.min(now, ...S.workouts.map(w => w.start)), out = [], from = days ? now - days * DAY : first;
  if (now - from <= 100 * DAY) { const d = mondayOf(from); while (d <= now) { const at = d.getTime(); d.setDate(d.getDate() + 7); out.push({ at, to: d.getTime() }); } }
  else { const a = new Date(from), d = new Date(a.getFullYear(), a.getMonth(), 1); while (d <= now) { const at = d.getTime(); d.setMonth(d.getMonth() + 1); out.push({ at, to: d.getTime() }); } out.splice(0, out.length - 24); out.long = true; }
  return out;
}
const fill = (list, f) => Object.assign(list.map(p => ({ ...p, v: f(between(p.at, p.to)) })), { long: list.long });
function change(now, before) { if (!before) return ''; const d = Math.round((now - before) / before * 100); return `<span class="delta ${d > 0 ? 'up' : ''}">${d > 0 ? '▲' : d < 0 ? '▼' : ''} ${Math.abs(d)}%</span>`; }
function totalsRow(a, b) { return `<div class="quad">${[['Workouts', a.n, b?.n, String(a.n)], ['Time', a.time, b?.time, hours(a.time)], ['Volume', a.vol, b?.vol, kg(a.vol) + ' kg'], ['Sets', a.sets, b?.sets, String(a.sets)]].map(([t, x, y, show]) => `<div><span class="mute small">${t}</span><b>${show}</b>${change(x, y)}</div>`).join('')}</div>`; }
const muscleBars = sets => { const l = Object.entries(sets).sort((a, b) => b[1] - a[1]), hi = l[0]?.[1] || 1; return l.map(([m, n]) => `<div class="hbar"><span>${esc(m)}</span><i style="width:${n / hi * 100}%"></i><b>${n}</b></div>`).join('') || '<p class="empty">No sets in this period.</p>'; };
function radar(now, before) {
  const names = Object.keys(GROUPS), sum = s => names.map(g => GROUPS[g].reduce((t, m) => t + (s[m] || 0), 0)), share = l => { const t = l.reduce((a, b) => a + b, 0) || 1; return l.map(v => v / t); };
  const a = share(sum(now)), b = before && share(sum(before)), hi = Math.max(...a, ...(b || []), .01), pt = (i, q) => { const t = Math.PI * 2 * i / 6 - Math.PI / 2; return [165 + Math.cos(t) * q * 80, 122 + Math.sin(t) * q * 80]; }, line = l => l.map((v, i) => pt(i, v / hi).map(round).join(' ')).join('L');
  return `<svg class="radar" viewBox="0 0 330 236" role="img" aria-label="${names.map((g, i) => `${g} ${Math.round(a[i] * 100)}%`).join(', ')}">${[1, .66, .33].map(q => `<path d="M${names.map((_, i) => pt(i, q).map(round).join(' ')).join('L')}Z" fill="none" stroke="var(--line)"/>`).join('')}${b ? `<path d="M${line(b)}Z" fill="none" stroke="#8b8b91" stroke-width="2" stroke-dasharray="4 4"/>` : ''}<path d="M${line(a)}Z" fill="var(--hot)" fill-opacity=".2" stroke="var(--hot)" stroke-width="2" stroke-linejoin="round"/>${a.map((v, i) => { const [x, y] = pt(i, v / hi); return `<circle cx="${x}" cy="${y}" r="4" fill="var(--hot)" stroke="var(--p)" stroke-width="2"/>`; }).join('')}${names.map((g, i) => { const [x, y] = pt(i, 1.13); return `<text x="${x}" y="${y + (i === 0 ? -8 : i === 3 ? 12 : 0)}" text-anchor="${[0, 3].includes(i) ? 'middle' : i < 3 ? 'start' : 'end'}">${g} <tspan font-weight="700" fill="var(--k)">${Math.round(a[i] * 100)}%</tspan></text>`; }).join('')}</svg><p class="small mute legend"><i style="background:var(--hot)"></i>This period${b ? '<i class="dash"></i>Period before' : ''}</p>`;
}
const shareOfSpan = () => { const now = Date.now(), a = between(span ? now - span * DAY : 0, now + 1), b = span ? between(now - 2 * span * DAY, now - span * DAY) : []; return [a, b.length ? b : null]; };
const pageHead = t => `<div class="row head"><button class="round" data-do="back" aria-label="Back">${icon('left')}</button><h1 class="grow">${title(t)}</h1></div>`;
const lifts = () => [...R.by].filter(([, r]) => ['weight', 'added'].includes(r.kind));
const topMax = (r, from, to) => Math.max(0, ...r.sessions.filter(s => s.at >= from && s.at < to).flatMap(s => s.sets.filter(x => x.t !== 'w' && x.done !== false).map(oneRepMax)));
const PAGES = {
  dist() {
    const [a, b] = shareOfSpan(), sa = muscleSets(a, muscleOf), sb = b && muscleSets(b, muscleOf);
    return `${pageHead('Muscles')}<div class="bare">${seg(SPANS, span, 'span')}</div><section class="card">${totalsRow(totals(a), b && totals(b))}</section><section class="card"><h2>Where your sets go</h2>${radar(sa, sb)}</section><section class="card">${bodyMap(sa)}</section><section class="card"><h2>Sets per muscle</h2><p class="mute small" style="margin-bottom:6px">A helping muscle counts as half a set, for example triceps on bench press.</p>${muscleBars(sa)}</section>`;
  },
  sets() {
    const f = fill(periods(span), l => muscleSets(l, muscleOf)[muscle] || 0), n = f.reduce((t, x) => t + x.v, 0);
    return `${pageHead('Set count')}<div class="stickbar" style="position:static"><div class="chips" style="margin-top:0">${Object.values(GROUPS).flat().map(m => `<button data-do="muscle" data-a="${m}" aria-pressed="${m === muscle}">${m}</button>`).join('')}</div></div><div class="bare">${seg(SPANS, span, 'span')}</div><section class="card"><h2>${muscle}</h2><p class="mute small">${count(n, 'set')}, about ${round(Math.round(n / f.length * 10) / 10)} a ${f.long ? 'month' : 'week'}. Tap a column to read it.</p>${bars(f, v => count(v, 'set'))}</section><section class="card"><h2>${muscle} exercises you did</h2>${tally().filter(([x]) => muscleOf(x) === muscle || helpers(x, muscleOf(x)).includes(muscle)).slice(0, 12).map(tallyRow).join('') || '<p class="empty">None in this period.</p>'}</section>`;
  },
  main() { return `${pageHead('Main lifts')}<div class="bare">${seg(SPANS, span, 'span')}</div><section class="card"><h2>What you do most</h2>${tally().slice(0, 25).map(tallyRow).join('') || '<p class="empty">No workouts in this period.</p>'}</section>`; },
  strength() {
    const now = Date.now(), from = span ? now - span * DAY : 0, big = ['Squat (Barbell)', 'Bench Press (Barbell)', 'Deadlift (Barbell)'], best = big.map(n => R.by.get(n) ? topMax(R.by.get(n), 0, now + 1) : 0);
    const l = lifts().map(([n, r]) => [n, topMax(r, from, now + 1), span ? topMax(r, now - 2 * span * DAY, from) : 0, r.kind]).filter(x => x[1]).sort((a, b) => R.by.get(b[0]).sessions.length - R.by.get(a[0]).sessions.length).slice(0, 15), body = [...S.measures].filter(m => m.kg).sort((a, b) => b.at - a.at)[0]?.kg;
    return `${pageHead('Strength')}<section class="card"><h2>Squat, bench and deadlift</h2><div class="stat">${title(kg(best.reduce((a, b) => a + b, 0)))}</div><p class="mute small">kg, estimated one-rep maxes added up${body ? `. That is ${round(Math.round(best.reduce((a, b) => a + b, 0) / body * 10) / 10)} times your body weight` : ''}</p>${big.map((n, i) => `<button class="item row" data-do="detail" data-a="${n}">${tile(n)}<b class="grow">${n}</b><b>${best[i] ? Math.round(best[i]) + ' kg' : 'Not done yet'}</b></button>`).join('')}</section><div class="bare">${seg(SPANS, span, 'span')}</div><section class="card"><h2>Estimated one-rep max</h2><p class="mute small">From sets of 10 reps or fewer${span ? ', compared with the period before' : ''}.</p>${l.map(([n, v, was, k]) => `<button class="item row" data-do="detail" data-a="${esc(n)}">${tile(n)}<b class="grow">${esc(n)}</b><span style="text-align:right"><b>${k === 'added' ? '+' : ''}${Math.round(v)} kg</b><br>${change(v, was)}</span></button>`).join('') || '<p class="empty">No lifts in this period.</p>'}</section>`;
  },
  report() {
    const d = repAt ?? (repAt = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime()), a = new Date(d), y = a.getFullYear(), m = a.getMonth(), end = new Date(y, m + 1, 1).getTime(), l = between(d, end), b = between(new Date(y, m - 1, 1).getTime(), d), sets = muscleSets(l, muscleOf);
    const prs = l.flatMap(w => [...new Set(w.ex.map(e => e.n))].filter(n => markOf(w, n) === 'pr').map(n => [n, w.start, bestOf(w.ex.filter(e => e.n === n).flatMap(e => e.sets), kindOf(n))])).reverse();
    return `<div class="row head"><button class="round" data-do="back" aria-label="Back">${icon('left')}</button><h1 class="grow">${title(MON[m])}</h1><button class="round" data-do="reportMonth" data-a="-1" aria-label="Month before">${icon('left')}</button><button class="round" data-do="reportMonth" data-a="1" aria-label="Month after" ${end > Date.now() ? 'disabled' : ''}>${icon('right')}</button></div><p class="mute" style="padding:0 8px">Monthly report, ${y}${b.length ? '. Compared with ' + MON[(m + 11) % 12] : ''}</p>
      ${l.length ? `<section class="card">${totalsRow(totals(l), b.length ? totals(b) : null)}</section><section class="card"><h2>${count(prs.length, 'all-time PR')}</h2>${prs.map(([n, at, s]) => `<button class="item row" data-do="detail" data-a="${esc(n)}">${tile(n)}<span class="grow"><b>${esc(n)}</b><br><span class="mute small">${dayText(at)}</span></span><b>${setText(s, kindOf(n))}</b></button>`).join('') || '<p class="mute small" style="padding:8px 0">No new records this month.</p>'}</section><section class="card"><h2>Muscles trained</h2>${bodyMap(sets)}${muscleBars(sets)}</section><section class="card"><h2>Most done</h2>${tally(l).slice(0, 5).map(tallyRow).join('')}</section>` : `<p class="empty">No workouts in ${MON[m]}.</p>`}`;
  },
  year() {
    const day = new Map(); for (const w of S.workouts) { const k = dayKey(w.start); day.set(k, (day.get(k) || 0) + volume(w.ex)); }
    const hi = Math.max(...day.values(), 1), years = [...new Set([new Date().getFullYear(), ...S.workouts.map(w => new Date(w.start).getFullYear())])].sort((a, b) => b - a), byDow = Array(7).fill(0); for (const w of S.workouts) byDow[(new Date(w.start).getDay() + 6) % 7]++;
    const most = Math.max(...byDow, 1);
    return `${pageHead('Consistency')}${years.map(y => { const months = MON.map((name, m) => { const lead = (new Date(y, m, 1).getDay() + 6) % 7, len = new Date(y, m + 1, 0).getDate(); return `<div><span class="small mute">${name.slice(0, 3)}</span><div class="mini7">${'<i class="no"></i>'.repeat(lead)}${Array.from({ length: len }, (_, i) => { const v = day.get(dayKey(new Date(y, m, i + 1))); return `<i style="background:${v === undefined ? HEAT[0] : HEAT[Math.max(1, Math.ceil(v / hi * 4))]}"></i>`; }).join('')}</div></div>`; }).join(''), n = [...day.keys()].filter(k => k.startsWith(y + '-')).length; return `<section class="card"><h2>${y}</h2><p class="mute small">${count(n, 'day')} trained. Darker means more weight lifted.</p><div class="year">${months}</div></section>`; }).join('')}<section class="card"><h2>Days you train</h2>${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d, i) => `<div class="hbar"><span>${d}</span><i style="width:${byDow[i] / most * 100}%"></i><b>${byDow[i]}</b></div>`).join('')}</section>`;
  },
  body() {
    const l = [...S.measures].sort((a, b) => a.at - b.at), have = MEASURES.filter(([k]) => l.some(m => m[k])), now = have.find(([k]) => k === measure) || have[0], pts = now ? l.filter(m => m[now[0]]).map(m => ({ at: m.at, v: m[now[0]] })) : [];
    return `${pageHead('Body')}<button class="btn dark wide" data-do="measure">${icon('plus')}Add measurements</button>${now ? `<div class="stickbar" style="position:static"><div class="chips" style="margin-top:0">${have.map(([k, t]) => `<button data-do="showMeasure" data-a="${k}" aria-pressed="${k === now[0]}">${t}</button>`).join('')}</div></div><section class="card"><h2>${now[1]}</h2>${pts.length > 1 ? lineChart(pts, ' ' + now[2]) : `<p class="mute small">${pts[0].v} ${now[2]}. Add another to see a chart.</p>`}</section>` : ''}
      <section class="card"><div class="row"><h2>Progress photos</h2><button class="btn well" data-do="addShot">${icon('plus')}Add</button></div><p class="mute small">Kept only on this phone and in your backup files.</p><div class="picks">${[...X].sort((a, b) => b.at - a.at).map(x => `<button class="thumb" data-do="shot" data-a="${x.at}" aria-label="Photo from ${dayText(x.at)}"><img alt="" src="${x.src}"><span class="cap2">${dayText(x.at, { day: 'numeric', month: 'short', year: '2-digit' })}</span></button>`).join('')}</div></section>
      <section class="card"><h2>Measurement history</h2>${[...l].reverse().slice(0, 30).map(b => `<div class="item row"><span class="grow"><b>${dayText(b.at)}</b><br><span class="mute small">${MEASURES.filter(([k]) => b[k]).map(([k, t, u]) => `${t} ${b[k]} ${u}`).join(', ')}</span></span><button class="round plain" data-do="dropMeasure" data-a="${b.at}" aria-label="Delete">${icon('x')}</button></div>`).join('') || '<p class="mute small" style="padding:8px 0">Nothing added yet.</p>'}</section>`;
  },
};
const MEASURES = [['kg', 'Weight', 'kg'], ['fat', 'Body fat', '%'], ['neck', 'Neck', 'cm'], ['shoulders', 'Shoulders', 'cm'], ['chest', 'Chest', 'cm'], ['armL', 'Left biceps', 'cm'], ['armR', 'Right biceps', 'cm'], ['foreL', 'Left forearm', 'cm'], ['foreR', 'Right forearm', 'cm'], ['waist', 'Waist', 'cm'], ['hips', 'Hips', 'cm'], ['thighL', 'Left thigh', 'cm'], ['thighR', 'Right thigh', 'cm'], ['calfL', 'Left calf', 'cm'], ['calfR', 'Right calf', 'cm']];
function tally(list = shareOfSpan()[0]) { const t = new Map(); for (const w of list) for (const n of new Set(w.ex.map(e => e.n))) { const x = t.get(n) || { n: 0, sets: 0 }; x.n++; x.sets += w.ex.filter(e => e.n === n).reduce((a, e) => a + e.sets.filter(s => s.t !== 'w').length, 0); t.set(n, x); } return [...t].sort((a, b) => b[1].n - a[1].n || b[1].sets - a[1].sets); }
const tallyRow = ([n, x]) => `<button class="item row" data-do="detail" data-a="${esc(n)}">${tile(n)}<span class="grow"><b>${esc(n)}</b><br><span class="mute small">${count(x.sets, 'set')}</span></span><b>${x.n === 1 ? 'once' : x.n + ' times'}</b></button>`;
const MORE_STATS = [['report', 'Monthly report', 'Totals, records and muscles for any month', 7], ['dist', 'Muscle distribution', 'Balance chart and body map, against last period', 4], ['sets', 'Set count per muscle', 'Week by week for each muscle', 3], ['strength', 'Strength', 'One-rep maxes and your big three total', 5], ['main', 'Main exercises', 'What you do most often', 2], ['year', 'Consistency', 'Every training day of the year', 6], ['body', 'Body and photos', '15 measurements and progress photos', 1]];
function statsView() {
  const gear = `<button class="round" data-do="settings" aria-label="Settings">${icon('gear')}</button>`;
  if (!S.workouts.length) return `<div class="row head"><h1>${title('Stats')}</h1>${gear}</div><p class="empty">Your PRs, body map and advanced statistics appear here once you log a workout or load your history.</p><button class="btn dark wide" data-do="login">Log in</button><button class="btn wide" style="margin-top:8px" data-do="import">Import a file</button>`;
  const now = Date.now(), months = Array.from({ length: 6 }, (_, i) => monthKey(new Date(new Date().getFullYear(), new Date().getMonth() - 5 + i, 1))), tops = lifts().sort((a, b) => b[1].sessions.length - a[1].sessions.length).slice(0, 6);
  const to = now + 1 - bodyWeek * 7 * DAY, week = between(to - 7 * DAY, to), sets = muscleSets(week, muscleOf), [, read, words] = TREND[trend], cols = fill(periods(84).slice(-12), l => read(totals(l)));
  const box = (v, t) => `<section class="card" style="margin-top:0"><div class="stat">${title(String(v))}</div><p class="mute small">${t}</p></section>`;
  return `<div class="row head"><h1>${title('Stats')}</h1>${gear}</div>
  <section class="card" style="margin-top:0"><div class="row"><div class="grow"><h2>${bodyWeek ? `${dayText(to - 7 * DAY, { day: 'numeric', month: 'short' })} to ${dayText(to - DAY, { day: 'numeric', month: 'short' })}` : 'Last 7 days'}</h2><p class="mute small">${count(week.length, 'workout')}, ${count(totals(week).sets, 'set')}</p></div><button class="round plain" data-do="bodyWeek" data-a="1" aria-label="Week before">${icon('left')}</button><button class="round plain" data-do="bodyWeek" data-a="-1" aria-label="Week after" ${bodyWeek ? '' : 'disabled'}>${icon('right')}</button></div>${bodyMap(sets)}</section>
  <div class="pair" style="margin-top:8px">${box(S.workouts.length, 'workouts logged')}${box([...R.marks.values()].filter(m => m === 'pr').length, 'all-time PRs set')}${box(streak(S.workouts, now), 'weeks in a row')}${box(Math.round(totals(S.workouts).time / 36e5), 'hours trained')}</div>
  <section class="card"><h2>Week by week</h2><p class="mute small">This week ${words(cols.at(-1).v)}, last week ${words(cols.at(-2)?.v || 0)}.</p>${seg(Object.entries(TREND).map(([k, [t]]) => [k, t]), trend, 'trend')}${bars(cols, words)}</section>
  <h2 style="padding:20px 8px 0">Advanced statistics</h2><section class="card" style="padding-top:4px;padding-bottom:4px">${MORE_STATS.map(([id, t, about, n]) => `<button class="item row" data-do="page" data-a="${id}">${ball(n)}<span class="grow"><b>${t}</b><br><span class="mute small">${about}</span></span>${icon('right')}</button>`).join('')}</section>
  <section class="card"><h2>Monthly PRs</h2><p class="mute small">Gold is your all-time PR. Tap a lift for its chart.</p><div class="grid6" style="margin-top:8px">${months.map(m => `<span>${MON[+m.slice(5) - 1].slice(0, 3)}</span>`).join('')}${tops.map(([n, r]) => `<h3><button class="link" data-do="detail" data-a="${esc(n)}">${esc(n)}${icon('right')}</button></h3>${months.map(m => { const s = r.monthlyPR[m]; return `<span class="${s && s.at === r.allTimePR.at ? 'best' : ''}">${s ? `<b>${s.w}</b><br>× ${s.r}` : '<br>–'}</span>`; }).join('')}`).join('')}</div></section>`;
}

/* ---------- One exercise: records, every rep count, how to do it ---------- */
function recordCards(n, rec, k) {
  const loaded = k === 'weight' || k === 'added', best = {}; let out = '';
  if (loaded) {
    for (const s of rec.sessions) { const at = s.at, up = (key, v, note) => { if (v > (best[key]?.v || 0)) best[key] = { v, at, note }; }; up('session', volume([{ sets: s.sets }]), v => v); for (const x of s.sets) if (x.t !== 'w' && x.done !== false) { up('max', oneRepMax(x)); up('set', (x.w || 0) * (x.r || 0), setText(x, k)); up('reps', x.r || 0, setText(x, k)); } }
    out += `<section class="card"><h2>Personal records</h2>${[['Estimated one-rep max', best.max, b => Math.round(b.v) + ' kg'], ['Best set by volume', best.set, b => b.note], ['Best session volume', best.session, b => kg(b.v) + ' kg'], ['Most reps in a set', best.reps, b => b.note]].filter(x => x[1]).map(([t, b, f]) => `<div class="item row"><span class="grow">${t}<br><span class="mute small">${dayText(b.at, { day: 'numeric', month: 'short', year: 'numeric' })}</span></span><b>${f(b)}</b></div>`).join('')}</section>
      <section class="card"><h2>Best weight for each rep count</h2><div class="reps">${setRecords(rec.sessions).map(x => `<div><span class="mute small">${count(x.r, 'rep')}</span><b>${x.w} kg</b><span class="mute small">${dayText(x.at, { day: 'numeric', month: 'short', year: '2-digit' })}</span></div>`).join('')}</div></section>`;
  }
  return out;
}
function howCard(n) {
  const m = muscleOf(n), also = helpers(n, m), steps = howTo(n);
  return `<section class="card"><h2>How to do it</h2><p class="mute small">Works ${esc(m.toLowerCase())}${also.length ? `, with help from ${also.join(' and ').toLowerCase()}` : ''}.</p>${groupOf(m) === 'Other' ? '' : bodyMap({ [m]: 2, ...Object.fromEntries(also.map(a => [a, 1])) }).replace(/<div class="heat.*$/, '')}${steps ? `<ol class="how">${steps.map(s => `<li>${s}</li>`).join('')}</ol>` : ''}<a class="btn well" style="width:100%;text-decoration:none;color:inherit" href="https://www.youtube.com/results?search_query=${encodeURIComponent(n + ' how to')}" target="_blank" rel="noopener noreferrer">Find a video on YouTube</a></section>`;
}

/* ---------- Weekly plan ---------- */
const DOW = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const planned = (d = new Date()) => S.routines.find(r => r.id === S.plan?.[(d.getDay() + 6) % 7]);
const planCard = () => S.routines.length ? `<section class="card"><div class="row"><h2>Weekly plan</h2><button class="btn well" data-do="editPlan">Edit</button></div><div class="plan">${DOW.map((d, i) => { const r = S.routines.find(x => x.id === S.plan?.[i]); return `<div class="${i === (new Date().getDay() + 6) % 7 ? 'now' : ''}"><span class="small">${d.slice(0, 3)}</span>${r ? ball(i % 7 + 1) : '<i></i>'}<span class="small">${r ? esc(r.title) : 'Rest'}</span></div>`; }).join('')}</div></section>` : '';

/* ---------- Share card ---------- */
async function shareCard(w) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), prs = prCount(w), t = totals([w]), p = formAt(1, true), glow = p?.glow || '#ffc83d'; c.width = 1080; c.height = 830 + Math.min(8, w.ex.length) * 66;
  const pic = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const word = async (text, color, left, top, h) => { const svg = title(text, color).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '), [, wd] = svg.match(/viewBox="-2 -14 (\S+) 138"/), k = Math.min(h / 138, 960 / wd), i = await pic('data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${wd * k}" height="${138 * k}" `))); if (i) x.drawImage(i, left, top); };
  x.fillStyle = '#101013'; x.fillRect(0, 0, 1080, c.height);
  const img = p && await pic(p.src); if (img) { const k = Math.max(720 / img.width, 760 / img.height); x.save(); x.beginPath(); x.rect(400, 0, 680, 760); x.clip(); x.drawImage(img, 400 + (680 - img.width * k) * p.x / 100, (760 - img.height * k) * p.y / 100, img.width * k, img.height * k); x.restore(); }
  x.fillStyle = '#fff'; x.font = '700 46px "Instrument Sans"'; x.fillText(w.title.slice(0, 24), 60, 100); x.fillStyle = '#a6a6ae'; x.font = '400 34px "Instrument Sans"'; x.fillText(dayText(w.start), 60, 150);
  await word(kg(t.vol), glow, 60, 200, 170); x.fillText('power level, kg lifted', 60, 420); if (prs) await word(count(prs, 'new PR'), glow, 60, 470, 110);
  x.fillStyle = '#fff'; x.font = '700 40px "Instrument Sans"'; x.fillText(hours(t.time), 60, 660); x.fillText(count(t.sets, 'set'), 60, 715);
  x.fillRect(0, 760, 1080, c.height - 760); let y = 840;
  for (const e of w.ex.slice(0, 7)) { x.fillStyle = '#101013'; x.font = '400 36px "Instrument Sans"'; x.textAlign = 'left'; x.fillText(e.n.length > 36 ? e.n.slice(0, 35) + '…' : e.n, 60, y); x.font = '700 38px "Instrument Sans"'; x.textAlign = 'right'; x.fillText(setText(bestOf(e.sets, kindOf(e.n)), kindOf(e.n)), 1020, y); y += 66; }
  if (w.ex.length > 7) { x.textAlign = 'left'; x.fillStyle = '#63636a'; x.font = '400 32px "Instrument Sans"'; x.fillText(`and ${w.ex.length - 7} more`, 60, y); }
  return new Promise(r => c.toBlob(r, 'image/png'));
}
let X = []; // progress photos
const saveShots = () => store('shots', X).catch(failed);
async function addShot(file) { const b = await createImageBitmap(file), k = Math.min(1, 1000 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); X.push({ at: Math.max(Date.now(), ...X.map(x => x.at + 1)), src: c.toDataURL('image/jpeg', .82) }); }
const MORE = {
  page: a => { sub = { page: a }; draw(); }, span: a => { span = +a; draw(true); }, trend: a => { trend = a; draw(true); }, muscle: a => { muscle = a; const l = main.querySelector('.chips').scrollLeft; draw(true); main.querySelector('.chips').scrollLeft = l; }, bodyWeek: a => { bodyWeek = Math.max(0, bodyWeek + +a); draw(true); },
  reportMonth: a => { const d = new Date(repAt); repAt = new Date(d.getFullYear(), d.getMonth() + +a, 1).getTime(); draw(true); }, showMeasure: a => { measure = a; draw(true); },
  measure: () => openSheet(`<h2>Body measurements</h2><p class="mute small" style="margin-top:4px">Fill in only what you measured.</p><div class="pair" style="align-items:end">${MEASURES.map(([k, t, u]) => `<label class="field">${t}, ${u}<input class="in" inputmode="decimal" id="bm-${k}"></label>`).join('')}</div><div class="acts"><button class="btn well" data-do="close">Cancel</button><button class="btn dark" data-do="saveMeasure">Save</button></div>`),
  saveMeasure: () => { const m = { at: Date.now() }; for (const [k] of MEASURES) { const v = parseFloat($('#bm-' + k).value.replace(',', '.')); if (v > 0) m[k] = v; } if (Object.keys(m).length < 2) return toast('Fill in at least one number'); S.measures.push(m); save(); sheet.close(); draw(true); },
  addShot: () => choose('shot', 'image/*'), shot: a => { const s = X.find(x => x.at === +a); openSheet(`<h2>${dayText(s.at, { day: 'numeric', month: 'long', year: 'numeric' })}</h2><img alt="Progress photo" src="${s.src}" style="width:100%;border-radius:18px;margin-top:12px;display:block"><div class="acts"><button class="btn well red" data-do="dropShot" data-a="${a}">Delete</button><button class="btn dark" data-do="close">Done</button></div>`); },
  dropShot: a => ask('Delete this photo?', 'It cannot be undone.', 'Delete', () => { X = X.filter(x => x.at !== +a); saveShots(); draw(true); }, 'Cancel', true),
  editPlan: () => openSheet(`<h2>Weekly plan</h2><p class="mute small" style="margin-top:4px">The calendar offers that day’s routine with one tap.</p>${DOW.map((d, i) => `<label class="field">${d}<select id="plan-${i}"><option value="">Rest</option>${S.routines.map(r => `<option value="${esc(r.id)}" ${S.plan?.[i] === r.id ? 'selected' : ''}>${esc(r.title)}</option>`).join('')}</select></label>`).join('')}<div class="acts"><button class="btn well" data-do="close">Cancel</button><button class="btn dark" data-do="savePlan">Save</button></div>`),
  savePlan: () => { S.plan = Object.fromEntries(DOW.map((_, i) => [i, $('#plan-' + i).value]).filter(x => x[1])); save(); sheet.close(); draw(true); toast('Plan saved'); },
  share: async a => { const w = S.workouts.find(x => x.id === a), file = new File([await shareCard(w)], 'saiyan-workout.png', { type: 'image/png' }); sheet.close(); if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {}); const l = document.createElement('a'); l.href = URL.createObjectURL(file); l.download = file.name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5000); toast('Picture saved to your downloads'); },
};
