// Workout logic with no page code, so it can be tested on its own.
// Exercise list. After @: equipment codes. Lower-case codes add "(Barbell)" etc. to the name; "!" keeps the name as written.
// n reps only, w added weight, a assisted, T timed, D distance and time.
const EQUIPMENT = { b: 'Barbell', d: 'Dumbbell', c: 'Cable', m: 'Machine', s: 'Smith Machine', k: 'Kettlebell', l: 'Plate', e: 'Band', z: 'EZ Bar', t: 'Trap Bar', x: 'Suspension', n: 'Bodyweight', w: 'Weighted', a: 'Assisted', T: 'Timed', D: 'Cardio' };
const LIBRARY = {
  Chest: 'Bench Press@b,d,c,s,k,e;Incline Bench Press@b,d,c,s;Decline Bench Press@b,d,s,m;Chest Press@m,e;Iso-Lateral Chest Press@m;Incline Chest Press@m;Chest Fly@d,m,e,x;Incline Chest Fly@d;Decline Chest Fly@d;Seated Chest Fly@c;Low Cable Fly Crossovers@!c;Cable Fly Crossovers@!c;Butterfly (Pec Deck)@!m;Push Up@n,w;Incline Push Up@n;Decline Push Up@n;Diamond Push Up@n;Clap Push Up@n;Pike Push Up@n;Archer Push Up@n;Knee Push Up@n;Chest Dip@n,w,a;Ring Push Up@n;Svend Press@l;Floor Press@b,d;Pullover@d,m;Hex Press@d;Bench Press - Wide Grip@b;Spoto Press@b;Pause Bench Press@b;Landmine Chest Press@!b',
  Back: 'Pull Up@n,w,a;Chin Up@n,w,a;Wide Pull Up@n;Neutral Grip Pull Up@n;Muscle Up@n;Negative Pull Up@n;Scapular Pull Up@n;Lat Pulldown@c,m,e;Lat Pulldown - Close Grip@c;Reverse Grip Lat Pulldown@c;Single Arm Lat Pulldown@!c;Straight Arm Lat Pulldown@c;Rope Straight Arm Pulldown@!c;Bent Over Row@b,d,e,s;Pendlay Row@b;Yates Row@b;Meadows Row@b;T Bar Row@!b;Chest Supported Row@d,m;Chest Supported Incline Row@d;Dumbbell Row@!d;Gorilla Row@k;Seated Cable Row - V Grip@c;Seated Cable Row - Bar Grip@!c;Seated Cable Row - Bar Wide Grip@!c;Single Arm Cable Row@!c;Seated Row@m;Iso-Lateral Row@m;Iso-Lateral High Row@m;Iso-Lateral Low Row@m;Inverted Row@n;Renegade Row@d;Landmine Row@!b;Deadlift@b,d,t,s,k;Deficit Deadlift@b;Rack Pull@b;Back Extension@n,w,m;Reverse Hyperextension@n,w;Superman@n;Good Morning@b;Seal Row@b,d',
  Shoulders: 'Overhead Press@b,d,s,k;Seated Overhead Press@b,d;Shoulder Press@d,m;Seated Shoulder Press@m;Arnold Press@d;Push Press@!b;Landmine Press@!b;Z Press@b;Single Arm Shoulder Press@d,k;Lateral Raise@d,c,m,e;Single Arm Lateral Raise@c;Seated Lateral Raise@d;Leaning Lateral Raise@d;Front Raise@d,b,c,l,e;Rear Delt Reverse Fly@d,c,m;Rear Delt Fly - Single Arm@c;Chest Supported Reverse Fly@d;Face Pull@!c;Band Pull Apart@!e;Upright Row@b,d,c,z;Cuban Press@d;Handstand Push Up@n;Handstand Hold@T;External Rotation@c,d;Internal Rotation@c;Y Raise@d;Bradford Press@b;Bus Driver@!l;Viking Press@m',
  Traps: 'Shrug@b,d,s,m,c,t;Overhead Shrug@b;Farmers Walk@D;Behind the Back Shrug@b',
  Biceps: 'Bicep Curl@b,d,c,m,z,e,x;Hammer Curl@d,c,e;Seated Incline Curl@d;Preacher Curl@b,d,m,z,c;Concentration Curl@!d;Spider Curl@d,b,z;Behind the Back Curl@c;Single Arm Curl@c;Cross Body Hammer Curl@!d;Drag Curl@b;Reverse Curl@b,d,c,z;Zottman Curl@d;21s Bicep Curl@!b;Overhead Curl@c;Bayesian Curl@!c;Waiter Curl@d;Rope Cable Curl@!c;Plate Curl@!l;Wide Grip Curl@b;Kettlebell Curl@!k',
  Triceps: 'Triceps Pushdown@!c;Triceps Rope Pushdown@!c;Single Arm Triceps Pushdown@c;Reverse Grip Triceps Pushdown@!c;Overhead Triceps Extension@c,d,z,e;Single Arm Tricep Extension@d;Triceps Extension@d,b,c,m,x;Skullcrusher@b,d,z;Bench Press - Close Grip@b;Triceps Dip@n,w,a;Bench Dip@n;Seated Dip Machine@!m;Triceps Kickback@d,c;JM Press@b;Tate Press@d;Close Grip Push Up@n;Floor Triceps Dip@n;Rolling Triceps Extension@d;Cross Cable Triceps Extension@!c',
  Forearms: 'Wrist Curl@b,d,c;Seated Palms Up Wrist Curl@!d;Reverse Wrist Curl@b,d;Wrist Roller@!l;Dead Hang@T;Plate Pinch@T;Gripper@m;Behind the Back Wrist Curl@b;Towel Hang@T',
  Quads: 'Squat@b,d,s,n,k,m,e,x;Front Squat@b,k,s;Goblet Squat@d,k;Hack Squat@m,b;Pendulum Squat@m;Belt Squat@m;Box Squat@b;Pause Squat@b;Zercher Squat@!b;Overhead Squat@b;Safety Bar Squat@!b;Leg Press@m;Leg Press Horizontal@m;Single Leg Press@m;Leg Extension@m;Single Leg Extensions@!m;Lunge@b,d,n,k;Walking Lunge@n,d,b;Reverse Lunge@b,d,n;Lateral Lunge@n,d;Curtsy Lunge@d;Bulgarian Split Squat@b,d,n,s;Split Squat@b,d,n;Step Up@n,d,b;Pistol Squat@n,w;Sissy Squat@n,w;Jump Squat@n;Box Jump@n;Wall Sit@T;Landmine Squat@!b;Cossack Squat@n;Thruster@b,d,k;Sled Push@D',
  Hamstrings: 'Romanian Deadlift@b,d,s;Single Leg Romanian Deadlift@b,d,k;Straight Leg Deadlift@b,d;Lying Leg Curl@m;Seated Leg Curl@m;Standing Leg Curl@m;Single Leg Curl@m;Nordic Hamstrings Curl@n;Sumo Deadlift@b,k;Kettlebell Swing@!k;Glute Ham Raise@n,w;Stability Ball Leg Curl@n;Cable Pull Through@!c;Stiff Leg Deadlift@b',
  Glutes: 'Hip Thrust@b,m,n,d,s;Single Leg Hip Thrust@n,d;Glute Bridge@n,b;Single Leg Glute Bridge@n;Glute Kickback@m,c;Standing Cable Glute Kickbacks@!c;Donkey Kick@n;Hip Abduction@m,c,e;Lateral Band Walks@!e;Clamshell@n;Frog Pumps@n,d;Fire Hydrants@n;Kas Glute Bridge@b',
  Adductors: 'Hip Adduction@m,c;Copenhagen Plank@T;Sumo Squat@b,d,k',
  Calves: 'Standing Calf Raise@m,b,d,s,n;Seated Calf Raise@m,b,d;Calf Press@m;Single Leg Standing Calf Raise@n,d,m;Calf Extension@m;Donkey Calf Raise@m;Tibialis Raise@n,m',
  Abs: 'Crunch@n,w,m;Cable Crunch@!c;Decline Crunch@n,w;Bicycle Crunch@n;Reverse Crunch@n;Sit Up@n,w;Hanging Leg Raise@n,w;Hanging Knee Raise@n;Lying Leg Raise@n;Knee Raise Parallel Bars@n;Leg Raise Parallel Bars@n;Toes to Bar@n;Plank@T;Side Plank@T;Hollow Hold@T;Hollow Rock@n;L-Sit Hold@T;Ab Wheel@n;Russian Twist@n,w,l;Cable Twist@!c;Torso Rotation@m;Side Bend@d,c;Wood Chop@!c;V Up@n;Flutter Kicks@n;Scissor Kicks@n;Mountain Climber@n;Dead Bug@n;Heel Taps@n;Dragon Flag@n;Pallof Press@!c;Jackknife Sit Up@n;Landmine 180@!b;Ab Scissors@n',
  'Full body': 'Clean@b;Clean and Jerk@b;Clean and Press@b,d,k;Power Clean@b;Hang Clean@b;Snatch@b;Power Snatch@b;Hang Snatch@b;Split Jerk@b;High Pull@b;Burpee@n;Burpee Over the Bar@n;Turkish Get Up@k,d;Ball Slams@n;Wall Ball@!l;Man Maker@d;Bear Crawl@T;Battle Ropes@T;Tire Flip@n;Jumping Jack@n;Sandbag Carry@D;Inchworm@n',
  Cardio: 'Running@D;Treadmill@D;Walking@D;Hiking@D;Cycling@D;Spinning@D;Air Bike@D;Rowing Machine@D;Elliptical Trainer@D;Stair Machine@T;Climbing@T;Swimming@D;Jump Rope@T;Skating@D;Skiing@D;HIIT@T;Boxing@T;Yoga@T;Pilates@T;Stretching@T;Aerobics@T;Sprints@D',
};
const KIND = { n: 'reps', w: 'added', a: 'assist', T: 'time', D: 'dist' };
const EXERCISES = Object.entries(LIBRARY).flatMap(([m, text]) => text.split(';').flatMap(item => {
  const [name, codes] = item.split('@');
  return codes.split(',').map(c => {
    const bare = c[0] === '!' || 'nTD'.includes(c), code = c.replace('!', '');
    return { n: bare ? name : `${name} (${EQUIPMENT[code]})`, m, q: EQUIPMENT[code], k: KIND[code] || 'weight' };
  });
}));

const round = n => Math.round(n * 100) / 100;
const dayKey = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const monthKey = t => dayKey(t).slice(0, 7);
// What counts as better, most important number first. Heavier wins, then more reps.
function score(s, kind) {
  if (kind === 'reps') return [s.r || 0, 0];
  if (kind === 'time') return [s.d || 0, s.w || 0];
  if (kind === 'dist') return [s.m || 0, -(s.d || 0)];
  if (kind === 'assist') return [-(s.w || 0), s.r || 0];
  return [s.w || 0, s.r || 0];
}
const compare = (a, b, kind) => { const x = score(a, kind), y = score(b, kind); return x[0] - y[0] || x[1] - y[1]; };
const counts = (s, kind) => s.done !== false && s.t !== 'w' && (kind === 'time' ? s.d > 0 : kind === 'dist' ? s.m > 0 || s.d > 0 : s.r > 0);
const bestOf = (sets, kind) => sets.filter(s => counts(s, kind)).reduce((a, b) => !a || compare(b, a, kind) > 0 ? b : a, null);
const oneRepMax = s => !(s.r > 0) || s.r > 10 ? 0 : s.r === 1 ? s.w : s.w * (1 + s.r / 30); // Epley; poor above 10 reps
const volume = ex => ex.reduce((sum, e) => sum + e.sets.reduce((v, s) => v + (s.done === false || s.t === 'w' ? 0 : (s.w || 0) * (s.r || 0)), 0), 0);

// Replays history in order. For each exercise: every session, allTimePR and monthlyPR. marks: "workout|exercise" -> pr or match.
function buildRecords(workouts, kindOf) {
  const by = new Map(), marks = new Map();
  for (const w of [...workouts].sort((a, b) => a.start - b.start)) {
    const merged = new Map();
    for (const e of w.ex) merged.set(e.n, [...(merged.get(e.n) || []), ...e.sets]);
    for (const [n, sets] of merged) {
      const kind = kindOf(n), top = bestOf(sets, kind);
      if (!top) continue;
      const rec = by.get(n) || { kind, sessions: [], allTimePR: null, monthlyPR: {} };
      const set = { ...top, at: w.start }, month = monthKey(w.start);
      if (rec.allTimePR) {
        const diff = compare(top, rec.allTimePR, kind);
        if (diff >= 0) marks.set(`${w.id}|${n}`, diff > 0 ? 'pr' : 'match');
        if (diff > 0) rec.allTimePR = set;
      } else rec.allTimePR = set;
      if (!rec.monthlyPR[month] || compare(top, rec.monthlyPR[month], kind) > 0) rec.monthlyPR[month] = set;
      rec.sessions.push({ id: w.id, at: w.start, sets, top });
      by.set(n, rec);
    }
  }
  return { by, marks };
}
// What to say when a set is logged. Both records exclude the set itself.
function judge(set, kind, allTimePR, monthlyPR) {
  if (!counts({ ...set, done: true }, kind) || !allTimePR) return null;
  const all = compare(set, allTimePR, kind);
  if (all > 0) return 'pr';
  if (!all) return 'match';
  if (!monthlyPR) return null;
  const mon = compare(set, monthlyPR, kind);
  return mon > 0 ? 'month' : mon ? null : 'monthMatch';
}
// Main lift that has rested longest: opened at least two workouts in the last two weeks.
function nextLift(workouts, records, now) {
  const seen = {};
  for (const w of workouts) if (now - w.start < 14 * 864e5 && w.start <= now && w.ex[0]) { const n = w.ex[0].n; (seen[n] ||= []).push(w.start); }
  const pick = Object.entries(seen).filter(([n, t]) => t.length > 1 && ['weight', 'added'].includes(records.by.get(n)?.kind)).sort((a, b) => Math.max(...a[1]) - Math.max(...b[1]))[0];
  if (!pick) return null;
  const rec = records.by.get(pick[0]), base = rec.monthlyPR[monthKey(now)] || rec.sessions.at(-1).top;
  return { n: pick[0], w: base.w, r: base.r + 1, thisMonth: !!rec.monthlyPR[monthKey(now)] };
}
function plates(total, bar, sizes = [25, 20, 15, 10, 5, 2.5, 1.25]) {
  let left = round((total - bar) / 2);
  const out = [];
  if (left < 0) return { out, left: 0, light: true };
  for (const p of sizes) while (left >= p - 1e-9) { out.push(p); left = round(left - p); }
  return { out, left };
}
const warmups = top => [[.4, 8], [.6, 5], [.8, 3]].map(([q, r]) => ({ w: Math.round(top * q / 2.5) * 2.5, r, t: 'w', done: false })).filter(s => s.w > 0 && s.w < top);

function parseCSV(text) {
  const rows = [[]]; let cell = '', quoted = false;
  text = text.replace(/^\ufeff/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ',') { rows.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1).push(cell.replace(/\r$/, '')); cell = ''; rows.push([]); }
    else cell += c;
  }
  rows.at(-1).push(cell);
  const [head, ...body] = rows.filter(row => row.some(v => v.trim()));
  return (body || []).map(row => Object.fromEntries(head.map((h, i) => [h.trim(), row[i] ?? ''])));
}
const TYPE_IN = { warmup: 'w', dropset: 'd', failure: 'f' };
function fromHevyCSV(text) {
  const rows = parseCSV(text), out = new Map();
  if (!rows.length || !('exercise_title' in rows[0]) || !('start_time' in rows[0])) throw new Error('This is not a Hevy workout export.');
  for (const x of rows) {
    const start = Date.parse(x.start_time.replace(',', '')), key = x.start_time + x.title;
    if (Number.isNaN(start)) throw new Error(`Could not read the date "${x.start_time}".`);
    if (!out.has(key)) out.set(key, { id: 'csv' + start, title: x.title, start, end: Date.parse(x.end_time.replace(',', '')) || start, note: x.description || '', ex: [] });
    const w = out.get(key), num = v => v === '' || v == null ? undefined : +v;
    let e = w.ex.at(-1);
    if (!e || e.n !== x.exercise_title || (+x.set_index === 0 && e.sets.length)) w.ex.push(e = { n: x.exercise_title, note: x.exercise_notes || '', ss: x.superset_id === '' ? null : x.superset_id ?? null, sets: [] });
    const lbs = num(x.weight_lbs), miles = num(x.distance_miles);
    e.sets.push(JSON.parse(JSON.stringify({ w: num(x.weight_kg) ?? (lbs === undefined ? undefined : round(lbs * .45359237)), r: num(x.reps), m: miles === undefined ? (num(x.distance_km) === undefined ? undefined : num(x.distance_km) * 1000) : miles * 1609.344, d: num(x.duration_seconds), rpe: num(x.rpe), t: TYPE_IN[x.set_type] || 'n', done: true })));
  }
  return [...out.values()];
}
const KEEP = ['w', 'r', 'd', 'm', 'rpe'];
const fromHevyAPI = w => ({ id: w.id, title: w.title.replace(/\s*[\u2600-\u27bf\u{1f300}-\u{1faff}]\ufe0f?/gu, ''), start: Date.parse(w.start_time), end: Date.parse(w.end_time), note: w.description || '', ex: w.exercises.map(e => ({ n: e.title, note: e.notes || '', ss: e.superset_id, sets: e.sets.map(s => { const o = { t: TYPE_IN[s.type] || 'n', done: true, w: s.weight_kg, r: s.reps, d: s.duration_seconds, m: s.distance_meters, rpe: s.rpe }; for (const k of KEEP) if (o[k] == null) delete o[k]; return o; }) })) });
// Adds only workouts that are not here yet, matched by start minute.
function mergeWorkouts(mine, more) {
  const have = new Set(mine.map(w => Math.floor(w.start / 6e4)));
  const fresh = more.filter(w => !have.has(Math.floor(w.start / 6e4)));
  return { all: [...mine, ...fresh], added: fresh.length };
}
// How far through the pictures a workout is: 0 at the start, last picture when every set is done.
const stage = (done, total, count) => count < 2 || !total ? 0 : Math.min(count - 1, Math.floor(done / total * count));
// Search that forgives short forms, word order, plurals and small typos.
const SHORT = { rdl: 'romanian deadlift', sldl: 'straight leg deadlift', ohp: 'overhead press', bb: 'barbell', db: 'dumbbell', kb: 'kettlebell', bp: 'bench press', cgbp: 'bench press close grip', bss: 'bulgarian split squat', ghr: 'glute ham raise', pullup: 'pull up', pullups: 'pull up', chinup: 'chin up', chinups: 'chin up', pushup: 'push up', pushups: 'push up', situp: 'sit up', situps: 'sit up', stepup: 'step up', lats: 'back', pecs: 'chest', delts: 'shoulders', quad: 'quads', hams: 'hamstrings', hammies: 'hamstrings', bis: 'biceps', tris: 'triceps', core: 'abs', legs: 'quads', treadmil: 'treadmill', skullcrushers: 'skullcrusher', flye: 'fly', flyes: 'fly', flys: 'fly', flies: 'fly', pec: 'pec', smith: 'smith machine', military: 'overhead' };
function near(a, b, max) { // edit distance, giving up past max
  if (Math.abs(a.length - b.length) > max) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; if (Math.min(...row) > max) return false; }
  return row[b.length] <= max;
}
const wordsOf = t => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
function searchExercises(list, text, uses = () => 0) {
  const want = wordsOf(text).flatMap(w => wordsOf(SHORT[w] || w));
  if (!want.length) return [...list].sort((a, b) => uses(b.n) - uses(a.n) || a.n.localeCompare(b.n));
  const found = [];
  for (const e of list) {
    const name = wordsOf(e.n), extra = wordsOf(`${e.m} ${e.q}`); let total = 0;
    for (const w of want) {
      const stem = w.length > 3 ? w.replace(/s$/, '') : w, hit = name.findIndex(n => n.startsWith(stem)), slack = w.length > 7 ? 2 : w.length > 3 ? 1 : 0;
      const s = hit >= 0 ? (name[hit] === w ? 10 : 7) + (hit === 0 ? 2 : 0) : extra.some(n => n.startsWith(stem)) ? 4 : name.some(n => n.includes(stem) && stem.length > 2) ? 3 : slack && name.some(n => near(w, n, slack) || near(w, n.slice(0, w.length), slack)) ? 2 : 0;
      if (!s) { total = 0; break; }
      total += s;
    }
    if (total) found.push([total - name.length * .4 + Math.min(4, uses(e.n) * .4), e]);
  }
  return found.sort((a, b) => b[0] - a[0] || a[1].n.localeCompare(b[1].n)).map(x => x[1]);
}
// Weeks in a row with at least one workout. This week may still be empty.
function streak(workouts, now) {
  const week = t => { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayKey(d); };
  const have = new Set(workouts.map(w => week(w.start))), d = new Date(now); let n = 0;
  if (!have.has(week(d))) d.setDate(d.getDate() - 7);
  while (have.has(week(d))) { n++; d.setDate(d.getDate() - 7); }
  return n;
}
// Rough length of a routine: 40 seconds a set plus rest.
const estimate = (ex, rest) => Math.max(1, Math.round(ex.reduce((s, e) => s + e.sets.length * (40 + (e.rest ?? rest)), 0) / 60));
const TEMPLATES = [
  ['Push', 'Chest, shoulders, triceps', ['Bench Press (Barbell)', 'Incline Bench Press (Dumbbell)', 'Overhead Press (Barbell)', 'Lateral Raise (Dumbbell)', 'Triceps Rope Pushdown', 'Overhead Triceps Extension (Cable)']],
  ['Pull', 'Back, rear delts, biceps', ['Pull Up', 'Bent Over Row (Barbell)', 'Lat Pulldown (Cable)', 'Face Pull', 'Bicep Curl (Dumbbell)', 'Hammer Curl (Dumbbell)']],
  ['Legs', 'Quads, hamstrings, calves', ['Squat (Barbell)', 'Romanian Deadlift (Barbell)', 'Leg Press (Machine)', 'Seated Leg Curl (Machine)', 'Leg Extension (Machine)', 'Standing Calf Raise (Machine)']],
  ['Arms', 'Biceps, triceps, forearms', ['Bicep Curl (Barbell)', 'Skullcrusher (EZ Bar)', 'Seated Incline Curl (Dumbbell)', 'Triceps Pushdown', 'Hammer Curl (Dumbbell)', 'Wrist Curl (Dumbbell)']],
  ['Upper body', 'Everything above the waist', ['Bench Press (Barbell)', 'Bent Over Row (Barbell)', 'Seated Overhead Press (Dumbbell)', 'Lat Pulldown (Cable)', 'Bicep Curl (Dumbbell)', 'Triceps Pushdown']],
  ['Lower body', 'Everything below the waist', ['Squat (Barbell)', 'Hip Thrust (Barbell)', 'Lying Leg Curl (Machine)', 'Walking Lunge (Dumbbell)', 'Seated Calf Raise (Machine)', 'Hanging Leg Raise']],
  ['Full body', 'One session for everything', ['Squat (Barbell)', 'Bench Press (Barbell)', 'Bent Over Row (Barbell)', 'Overhead Press (Barbell)', 'Romanian Deadlift (Barbell)', 'Plank']],
];
if (typeof module !== 'undefined') module.exports = { EXERCISES, score, compare, bestOf, oneRepMax, volume, buildRecords, judge, nextLift, plates, warmups, parseCSV, fromHevyCSV, fromHevyAPI, mergeWorkouts, stage, searchExercises, streak, estimate, TEMPLATES, dayKey, monthKey };
