// Goku and Vegeta, drawn doing each lift. Always Super Saiyan; a PR lights his ki aura.
// Pose: h head [x, y, tilt], s shoulders, p hips, side: seen from the side, A / L: arm and leg joints, back / front: equipment, as text or made for the kit in use.
const INK = '#161a2c', IRON = '#4a5068', PAD = '#c5c9d6', SKIN = '#f5c39b', SHADE = '#e0a274';
const SUIT = { goku: { suit: '#f36a30', chest: '#f36a30', trim: '#2d568a', boot: '#2d568a', fist: SKIN, band: '#2d568a' }, vegeta: { suit: '#2c4aa0', chest: '#fff', trim: '#f0b32c', boot: '#fff', fist: '#fff', band: '#fff' } };
// Shading like the show: one flat darker tone on the side away from the light, which comes from the top left.
const DARK = 'rgba(14,14,44,.27)', CONTACT = 'rgba(14,14,44,.3)';
const plate = (x, y, q) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${IRON}"/><path d="M${x + q * .7} ${y - q * .7}A${q} ${q} 0 0 1 ${x - q * .7} ${y + q * .7}Q${x + q * .45} ${y + q * .45} ${x + q * .7} ${y - q * .7}Z" fill="rgba(8,8,28,.38)" stroke="none"/><circle cx="${x}" cy="${y}" r="${q * .66}" fill="none" stroke="#7d839b" stroke-width="1"/><circle cx="${x}" cy="${y}" r="${q * .24}" fill="#d5d8e2"/>`;
const bell = (x, y) => `<path d="M${x - 5} ${y}h10" fill="none"/><rect x="${x - 7.5}" y="${y - 4.5}" width="4.5" height="9" rx="1.2" fill="${IRON}"/><rect x="${x + 3}" y="${y - 4.5}" width="4.5" height="9" rx="1.2" fill="${IRON}"/>`;
const kettle = (x, y) => `<path d="M${x - 4} ${y + 6}C${x - 6} ${y - 3} ${x + 6} ${y - 3} ${x + 4} ${y + 6}" fill="none" stroke-width="2.4"/><circle cx="${x}" cy="${y + 8}" r="5.5" fill="${IRON}"/>`;
const rod = d => `<path d="${d}" fill="none" stroke-width="2.4"/>`, wire = d => `<path d="${d}" fill="none" stroke-width="1.1"/>`, floor = rod('M0 61H64');
const pad = (x, y, w, h, c = PAD) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.8" fill="${c}"/><rect x="${x + .8}" y="${y + h * .55}" width="${w - 1.6}" height="${h * .45 - .8}" fill="${DARK}" stroke="none"/>`;
const slope = d => `<path d="${d}" fill="none" stroke-width="7.5"/><path d="${d}" fill="none" stroke="${PAD}" stroke-width="4.5"/>`;
// One weight held at x, y (seen from the side), and a pair or a bar held at height y (seen from the front).
const held = (x, y, q = 10) => kit => ({ d: bell(x, y), k: kettle(x, y), p: plate(x, y, q * .7), c: wire(`M${x} ${y}L64 ${y > 32 ? 60 : 2}`) + rod(`M${x} ${y - 4}v8`), n: '' })[kit] ?? plate(x, y, q);
const across = (x, y, wide = 4) => kit => kit === 'd' ? bell(x, y) + bell(64 - x, y) : kit === 'k' ? kettle(x, y) + kettle(64 - x, y) : kit === 'c' ? wire(`M${x} ${y}L2 ${y > 32 ? 60 : -2}M${64 - x} ${y}L62 ${y > 32 ? 60 : -2}`) : kit === 'n' ? '' : kit === 'p' ? plate(32, y, 8) : rod(`M${wide} ${y}H${64 - wide}`) + pad(wide + 1, y - 9, 4.5, 18, IRON) + pad(58.5 - wide, y - 9, 4.5, 18, IRON);
const both = a => [a, a.map(([x, y]) => [64 - x, y])];
const STAND = both([[29, 40], [26.5, 49], [25, 58]]), SITS = both([[29, 41], [20, 43], [20, 57]]), STRIDE = [[[21, 40], [18, 49], [16, 58]], [[23, 40], [26, 49], [28, 58]]];
const UP = { h: [32, 13, 0], s: [32, 24], p: [32, 39], L: STAND, back: '', front: '' };
const BENCH = pad(8, 42, 36, 5) + rod('M14 47V58M38 47V58'), CHAIR = pad(8, 18, 6, 28) + pad(8, 44, 28, 5) + rod('M20 49V60');
const SEAT = { h: [20, 11, 0], s: [20, 22], p: [20, 38], side: 1, L: [[[21, 39], [37, 40], [37, 56]]], back: CHAIR, front: '' };
const FLAT = { h: [11.5, 35, -90], s: [21, 36.5], p: [39, 38], side: 1, L: [[[40, 38], [51, 40], [51, 57]]], back: BENCH, front: '' };
const BENT = { h: [14, 19, -30], s: [23, 26], p: [42, 34], side: 1, L: [[[42, 35], [37, 46], [43, 58]]], back: '', front: '' };
const POSES = {
  bench: { ...FLAT, A: [[[23, 35], [26, 26], [24, 17]]], front: held(24, 13, 11) },
  chestfly: { ...FLAT, A: [[[23, 35], [30, 25], [27, 14]]], front: held(27, 11, 8) },
  skull: { ...FLAT, A: [[[23, 35], [25, 23], [15, 17]]], front: held(14, 16, 8) },
  pullover: { ...FLAT, A: [[[23, 35], [16, 24], [5, 21]]], front: held(4, 20, 7) },
  incline: { h: [14, 20, -45], s: [21, 28.5], p: [36, 42], side: 1, A: [[[23, 29], [32, 25], [35, 16]]], L: [[[37, 43], [50, 42], [50, 57]]], back: slope('M11 31L36 52H49') + rod('M30 51V58'), front: held(36, 12, 10) },
  squat: { h: [32, 13, 0], s: [32, 24], p: [32, 39], A: both([[24.5, 25], [17, 31], [16, 21]]), L: both([[29, 40], [16, 43], [20, 57]]), back: kit => 'nx'.includes(kit) ? '' : rod('M1 20H63') + pad(3, 8, 4.5, 24, IRON) + pad(9, 11, 3.5, 18, IRON) + pad(56.5, 8, 4.5, 24, IRON) + pad(51.5, 11, 3.5, 18, IRON), front: '' },
  goblet: { h: [32, 13, 0], s: [32, 24], p: [32, 39], A: both([[24.5, 25], [21, 35], [29, 31]]), L: both([[29, 40], [16, 43], [20, 57]]), back: '', front: kit => kit === 'n' ? '' : kit === 'd' ? bell(32, 32) : kettle(32, 27) },
  deadlift: { h: [15, 21, -25], s: [22, 30], p: [40, 38], side: 1, A: [[[23, 32], [25, 41], [27, 50]]], L: [[[40, 39], [31, 47], [38, 59]]], back: '', front: held(27, 51, 9.5) },
  rdl: { h: [12, 21, -35], s: [21, 27], p: [41, 29], side: 1, A: [[[22, 29], [24, 38], [26, 46]]], L: [[[41, 30], [38, 44], [41, 59]]], back: '', front: held(26, 48, 9) },
  morning: { h: [12, 21, -35], s: [21, 27], p: [41, 29], side: 1, A: [[[22, 29], [29, 34], [27, 23]]], L: [[[41, 30], [38, 44], [41, 59]]], back: plate(26, 20, 9), front: '' },
  swing: { h: [22, 13, 0], s: [22, 24], p: [22, 39], side: 1, A: [[[22, 26], [33, 27], [43, 25]]], L: STRIDE, back: '', front: kit => kit === 'n' ? '' : kettle(46, 21) },
  row: { ...BENT, A: [[[24, 28], [31, 36], [27, 45]]], front: held(27, 48, 11) },
  kickback: { ...BENT, A: [[[24, 28], [37, 27], [49, 24]]], front: held(50, 23, 7) },
  cablerow: { h: [22, 15, 0], s: [22, 26], p: [22, 42], side: 1, A: [[[22, 28], [14, 36], [30, 36]]], L: [[[24, 43], [38, 40], [51, 49]]], back: rod('M58 12V60') + wire('M58 36H32') + pad(11, 47, 25, 5), front: rod('M31 31V41') },
  hangrow: { h: [11, 37, -75], s: [20, 41], p: [36, 47], side: 1, A: [[[21, 41], [25, 32], [24, 21]]], L: [[[36, 47], [47, 52], [57, 57]]], back: rod('M24 20V60') + floor, front: plate(24, 19, 3.5) },
  pullup: { h: [32, 18, 0], s: [32, 29], p: [32, 43], A: both([[24.5, 29], [17, 20], [19, 7]]), L: both([[29.5, 44], [26, 52], [30, 60]]), back: rod('M5 6H59'), front: kit => kit === 'b' ? wire('M32 44V48') + plate(32, 53, 6) : '' },
  latpull: { h: [32, 23, 0], s: [32, 34], p: [32, 47], A: both([[24.5, 34], [13, 27], [11, 13]]), L: both([[29, 48], [20, 49], [20, 60]]), back: rod('M4 11H60') + wire('M32 -5V11') + pad(22, 51, 20, 4), front: '' },
  pulldown: { h: [20, 14, -6], s: [21, 25], p: [22, 39], side: 1, A: [[[21, 27], [31, 29], [41, 31]]], L: STRIDE, back: rod('M56 3V60') + wire('M56 5L42 31'), front: rod('M40 26L44 36') },
  pushdown: { h: [22, 13, 0], s: [22, 24], p: [22, 39], side: 1, A: [[[22, 26], [18, 35], [32, 39]]], L: STRIDE, back: rod('M56 3V60') + wire('M56 5L34 38'), front: rod('M31 35L36 43') },
  pallof: { h: [22, 13, 0], s: [22, 24], p: [22, 39], side: 1, A: [[[22, 26], [32, 29], [42, 27]]], L: STRIDE, back: rod('M58 3V60') + wire('M58 27H42'), front: rod('M42 23V31') },
  cablecurl: { h: [22, 13, 0], s: [22, 24], p: [22, 39], side: 1, A: [[[22, 26], [22, 36], [33, 29]]], L: STRIDE, back: rod('M58 3V60') + wire('M58 57L35 29'), front: rod('M32 25L36 32') },
  facepull: { ...UP, A: both([[24.5, 25], [13, 21], [20, 12]]), back: wire('M20 12L30 -5M44 12L34 -5') },
  curl: { ...UP, A: both([[24.5, 25], [20, 35], [15, 26]]), front: across(14, 24) },
  seatcurl: { ...SEAT, A: [[[20, 25], [28, 33], [36, 24]]], front: held(38, 22, 8) },
  preacher: { ...SEAT, A: [[[20, 25], [30, 31], [39, 23]]], back: CHAIR + slope('M27 32L35 42'), front: held(41, 21, 8) },
  wrist: { ...SEAT, A: [[[20, 25], [24, 35], [38, 36]]], front: held(41, 34, 7) },
  press: { h: [32, 24, 0], s: [32, 34], p: [32, 46], A: both([[24.5, 34], [15, 24], [17, 7]]), L: both([[29, 47], [27, 54], [26, 60]]), back: '', front: across(17, 5, 1) },
  overhead: { h: [32, 25, 0], s: [32, 36], p: [32, 47], A: both([[24.5, 36], [16, 26], [26, 9]]), L: both([[29, 48], [27, 54], [26, 60]]), back: '', front: kit => kit === 'n' ? '' : kit === 'c' ? wire('M32 7L62 60') + rod('M25 7H39') : rod('M23 6H41') + pad(16, 0, 6.5, 12, IRON) + pad(41.5, 0, 6.5, 12, IRON) },
  handstand: { h: [32, 45, 180], s: [32, 34], p: [32, 20], A: both([[24.5, 34], [18, 45], [20, 58]]), L: both([[29.5, 19], [28, 8], [30, -2]]), back: floor, front: '' },
  raise: { ...UP, A: both([[24.5, 25], [16, 23], [8, 22]]), front: kit => kit === 'c' || kit === 'e' ? wire('M8 22L32 60M56 22L32 60') : bell(6, 22) + bell(58, 22) },
  frontraise: { h: [22, 13, 0], s: [22, 24], p: [22, 39], side: 1, A: [[[22, 26], [33, 26], [44, 23]]], L: STRIDE, back: '', front: held(46, 22, 8) },
  upright: { ...UP, A: both([[24.5, 25], [13, 24], [25, 33]]), front: across(25, 34) },
  carry: { ...UP, A: both([[24.5, 25], [20, 34], [19, 43]]), front: across(18, 45) },
  fly: { ...UP, A: both([[24.5, 25], [15, 30], [25, 38]]), back: rod('M3 3V60M61 3V60') + wire('M3 6L25 38M61 6L39 38') },
  deck: { h: [32, 13, 0], s: [32, 24], p: [32, 40], A: both([[24.5, 25], [14, 26], [14, 14]]), L: SITS, back: pad(25, 18, 14, 28) + pad(22, 44, 20, 5) + rod('M32 49V60'), front: pad(6, 9, 5.5, 19) + pad(52.5, 9, 5.5, 19) },
  machinepress: { ...SEAT, A: [[[20, 25], [27, 32], [39, 26]]], back: CHAIR + rod('M54 6V60M54 14L40 20'), front: rod('M40 20V32') },
  dip: { h: [32, 10, 0], s: [32, 21], p: [32, 35], A: both([[24.5, 22], [14, 27], [16, 38]]), L: both([[29.5, 36], [27, 46], [31, 54]]), back: rod('M8 40H22M42 40H56M11 40V61M53 40V61'), front: '' },
  benchdip: { h: [27, 15, 0], s: [27, 26], p: [29, 41], side: 1, A: [[[26, 28], [15, 31], [18, 41]]], L: [[[30, 42], [43, 45], [55, 56]]], back: pad(3, 42, 20, 5) + rod('M7 47V60M19 47V60') + floor, front: '' },
  pushup: { h: [12, 32, -70], s: [21, 37], p: [39, 43], side: 1, A: [[[22, 39], [20, 48], [21, 57]]], L: [[[39, 43], [49, 48], [58, 54]]], back: floor, front: '' },
  plank: { h: [10, 38, -75], s: [19, 42], p: [38, 46], side: 1, A: [[[20, 44], [19, 55], [29, 57]]], L: [[[38, 46], [48, 50], [58, 55]]], back: floor, front: '' },
  crunch: { h: [15, 32, -40], s: [21, 41], p: [34, 53], side: 1, A: [[[23, 42], [31, 39], [40, 38]]], L: [[[35, 52], [43, 38], [51, 54]]], back: floor, front: '' },
  legsup: { h: [9, 46, -85], s: [18, 51], p: [35, 53], side: 1, A: [[[19, 53], [27, 56], [35, 57]]], L: [[[36, 52], [46, 41], [54, 28]]], back: floor, front: '' },
  hangraise: { h: [26, 18, 0], s: [27, 29], p: [27, 43], side: 1, A: [[[26, 28], [17, 19], [19, 6]], [[28, 28], [37, 19], [35, 6]]], L: [[[28, 44], [41, 42], [54, 38]]], back: rod('M5 5H50'), front: '' },
  twist: { h: [18, 24, -20], s: [22, 34], p: [31, 49], side: 1, A: [[[23, 36], [28, 43], [37, 37]]], L: [[[32, 48], [43, 40], [55, 45]]], back: floor, front: kit => kit === 'n' ? '' : plate(39, 36, 6) },
  wheel: { h: [18, 31, -55], s: [25, 38], p: [42, 41], side: 1, A: [[[25, 40], [17, 47], [10, 53]]], L: [[[42, 42], [41, 56], [54, 57]]], back: floor, front: plate(9, 55, 5) },
  backext: { h: [12, 29, -60], s: [20, 32], p: [37, 34], side: 1, A: [[[21, 34], [28, 38], [22, 41]]], L: [[[37, 35], [47, 43], [56, 52]]], back: pad(30, 39, 12, 5) + rod('M36 44V61M56 52V61') + floor, front: '' },
  fly2: { h: [15, 27, -55], s: [23, 32], p: [39, 38], side: 1, A: [[[23, 34], [13, 41], [2, 42]]], L: [[[39, 38], [50, 40], [61, 37]]], back: '', front: '' },
  lunge: { h: [30, 10, 0], s: [30, 21], p: [30, 36], side: 1, A: [[[30, 23], [26, 32], [27, 42]]], L: [[[29, 37], [25, 51], [12, 57]], [[31, 37], [44, 41], [43, 57]]], back: '', front: held(27, 44, 9) },
  legpress: { h: [8, 28, -35], s: [15, 36], p: [27, 50], side: 1, A: [[[16, 38], [21, 47], [29, 52]]], L: [[[28, 49], [36, 36], [49, 29]]], back: slope('M7 40L23 57H34'), front: '<path d="M50 14L60 40" fill="none" stroke-width="6"/>' + `<path d="M50 14L60 40" fill="none" stroke="${IRON}" stroke-width="3.4"/>` },
  legext: { ...SEAT, A: [[[20, 25], [17, 35], [23, 43]]], L: [[[21, 39], [38, 40], [53, 35]]], front: plate(50, 31, 4.5) },
  legcurl: { ...SEAT, A: [[[20, 25], [24, 33], [32, 34]]], L: [[[21, 39], [39, 39], [35, 54]]], front: plate(38, 57, 5) },
  lyingcurl: { h: [9, 34, -80], s: [18, 37], p: [36, 38], side: 1, A: [[[19, 39], [16, 48], [11, 52]]], L: [[[37, 38], [51, 39], [48, 24]]], back: pad(14, 42, 38, 5) + rod('M20 47V60M46 47V60'), front: plate(45, 22, 4.5) },
  seatcalf: { ...SEAT, A: [[[20, 25], [24, 34], [33, 36]]], L: [[[21, 39], [38, 40], [38, 54]]], back: CHAIR + pad(34, 57, 14, 4), front: plate(38, 34, 6) },
  calf: { h: [32, 9, 0], s: [32, 20], p: [32, 34], A: both([[24.5, 21], [20, 30], [19, 39]]), L: both([[29.5, 35], [28, 45], [28, 53]]), back: pad(20, 56, 24, 5), front: across(18, 41) },
  hipthrust: { h: [9, 30, -60], s: [18, 35], p: [35, 37], side: 1, A: [[[19, 37], [25, 41], [33, 35]]], L: [[[36, 37], [48, 39], [47, 56]]], back: pad(4, 40, 17, 6) + rod('M8 46V60M17 46V60') + floor, front: kit => kit === 'n' ? '' : kit === 'd' ? bell(35, 30) : plate(35, 28, 9) },
  legback: { h: [25, 12, -6], s: [26, 23], p: [29, 37], side: 1, A: [[[26, 25], [18, 32], [11, 32]]], L: [[[29, 38], [28, 49], [27, 58]], [[31, 38], [42, 42], [53, 46]]], back: rod('M10 22V60'), front: kit => kit === 'c' ? wire('M10 58L53 47') : '' },
  knees: { h: [32, 13, 0], s: [32, 24], p: [32, 40], A: both([[24.5, 25], [20, 34], [23, 42]]), L: both([[29, 41], [15, 44], [17, 58]]), back: pad(25, 18, 14, 28) + pad(22, 46, 20, 5) + rod('M32 50V60'), front: pad(4, 38, 5, 13) + pad(55, 38, 5, 13) },
  wallsit: { h: [16, 12, 0], s: [16, 23], p: [16, 39], side: 1, A: [[[17, 25], [22, 34], [31, 36]]], L: [[[17, 40], [35, 40], [35, 57]]], back: pad(4, 0, 5, 61) + floor, front: '' },
  jump: { h: [32, 9, 0], s: [32, 20], p: [32, 33], A: both([[24.5, 20], [16, 13], [13, 3]]), L: both([[29, 34], [20, 40], [26, 48]]), back: pad(18, 55, 28, 6), front: '' },
  star: { ...UP, A: both([[24.5, 25], [15, 17], [9, 7]]), L: both([[29, 40], [22, 49], [16, 58]]) },
  run: { h: [35, 11, 8], s: [33, 22], p: [29, 36], side: 1, A: [[[33, 24], [23, 29], [17, 22]], [[33, 24], [38, 33], [47, 28]]], L: [[[28, 37], [21, 48], [8, 48]], [[30, 37], [43, 40], [40, 54]]], back: '', front: '' },
  bike: { h: [32, 9, 8], s: [29, 20], p: [21, 32], side: 1, A: [[[29, 22], [35, 30], [45, 28]]], L: [[[22, 33], [35, 38], [29, 50]]], back: '<circle cx="13" cy="51" r="9.5" fill="none" stroke-width="2.4"/><circle cx="51" cy="51" r="9.5" fill="none" stroke-width="2.4"/>' + rod('M13 51L23 40L30 51L45 38M23 40H45M51 51L45 29') + pad(15, 36, 13, 3.5, IRON), front: '' },
  boxing: { h: [27, 12, 5], s: [27, 23], p: [26, 38], side: 1, A: [[[27, 25], [32, 33], [37, 24]], [[27, 25], [39, 25], [51, 22]]], L: [[[25, 39], [19, 49], [15, 58]], [[27, 39], [35, 48], [37, 58]]], back: '', front: '' },
  sled: { h: [34, 18, 25], s: [30, 28], p: [18, 37], side: 1, A: [[[30, 30], [38, 33], [47, 30]]], L: [[[18, 38], [10, 48], [3, 56]], [[18, 38], [28, 46], [21, 58]]], back: rod('M50 18V56') + pad(44, 54, 20, 5, IRON) + plate(57, 48, 7), front: '' },
};
const POSE_OF = [
  [/incline.*curl/i, 'seatcurl'], [/preacher|spider|concentration/i, 'preacher'], [/wrist|gripper|pinch/i, 'wrist'], [/standing leg curl/i, 'legback'], [/lying leg curl|nordic|single leg curl|glute ham/i, 'lyingcurl'], [/ball leg curl|hip thrust|glute bridge|frog/i, 'hipthrust'], [/leg curl/i, 'legcurl'],
  [/leg extension/i, 'legext'], [/leg press|calf press|calf extension/i, 'legpress'], [/seated calf/i, 'seatcalf'], [/calf|tibialis/i, 'calf'], [/kickback.*(tri)|triceps kickback/i, 'kickback'], [/kickback|donkey|hydrant|clamshell/i, 'legback'], [/abduction|adduction|band walk/i, 'knees'],
  [/good morning/i, 'morning'], [/romanian|straight leg d|stiff/i, 'rdl'], [/swing|pull through/i, 'swing'], [/deadlift|rack pull|tire/i, 'deadlift'], [/lunge|split squat|step up|pistol|climbing stairs|stair/i, 'lunge'], [/jump squat|box jump|burpee/i, 'jump'], [/wall sit/i, 'wallsit'], [/goblet|zercher|landmine squat|sumo squat|cossack|belt squat|front squat/i, 'goblet'], [/overhead squat|thruster/i, 'press'], [/squat/i, 'squat'], [/sled/i, 'sled'],
  [/inverted row/i, 'hangrow'], [/renegade|man maker/i, 'pushup'], [/upright row|high pull/i, 'upright'], [/cable row|seated row|lateral row|high row|low row|rowing/i, 'cablerow'], [/\brow\b/i, 'row'], [/straight arm/i, 'pulldown'], [/pulldown/i, 'latpull'], [/pull up|chin up|muscle up|dead hang|towel|climbing/i, 'pullup'], [/back extension|hyperextension/i, 'backext'], [/superman|swimming/i, 'fly2'],
  [/reverse fly \(machine/i, 'deck'], [/reverse fly/i, 'raise'], [/face pull|rear delt|pull apart|rotation \(|external|internal|cuban/i, 'facepull'], [/lateral raise|y raise/i, 'raise'], [/front raise|bus driver|battle|svend/i, 'frontraise'], [/pec deck|seated chest fly|fly \(machine/i, 'deck'], [/crossover/i, 'fly'], [/fly/i, 'chestfly'], [/pullover/i, 'pullover'],
  [/handstand|pike push/i, 'handstand'], [/push up|bear crawl|inchworm|mountain climber/i, 'pushup'], [/bench dip|floor triceps dip/i, 'benchdip'], [/\bdips?\b/i, 'dip'], [/skullcrusher|tate|jm press|rolling/i, 'skull'], [/overhead triceps|triceps? extension/i, 'overhead'], [/pushdown/i, 'pushdown'], [/chest press \(machine/i, 'machinepress'], [/incline/i, 'incline'], [/bench press|chest press|floor press|hex press|spoto/i, 'bench'],
  [/pallof/i, 'pallof'], [/press|jerk|snatch|get up|wall ball/i, 'press'], [/clean/i, 'upright'], [/shrug|walk \(|farmers|carry|side bend|roller/i, 'carry'], [/ball slam/i, 'overhead'], [/cable curl|bayesian|curl \(cable/i, 'cablecurl'], [/curl/i, 'curl'],
  [/cable twist|chop|landmine 180|torso/i, 'pallof'], [/cable crunch/i, 'facepull'], [/hanging|parallel bars|toes to bar|l-sit/i, 'hangraise'], [/twist|v up|jackknife/i, 'twist'], [/ab wheel/i, 'wheel'], [/plank/i, 'plank'], [/crunch|sit up|heel taps/i, 'crunch'], [/leg raise|hollow|flutter|scissor|dead bug|dragon flag/i, 'legsup'],
  [/cycling|spinning|bike/i, 'bike'], [/boxing|hiit/i, 'boxing'], [/jumping jack|jump rope|yoga|pilates|stretch|aerobics/i, 'star'], [/running|treadmill|walking|hiking|elliptical|sprint|skating|skiing/i, 'run'],
];
// Custom exercises that match nothing get a pose for their muscle.
const BY_MUSCLE = { Chest: 'bench', Back: 'row', Shoulders: 'press', Traps: 'carry', Biceps: 'curl', Triceps: 'pushdown', Forearms: 'wrist', Quads: 'squat', Hamstrings: 'rdl', Glutes: 'hipthrust', Adductors: 'knees', Calves: 'calf', Abs: 'crunch', Cardio: 'run' };
const poseOf = (n, m) => POSE_OF.find(([re]) => re.test(n))?.[1] || BY_MUSCLE[m] || 'boxing';
const kitOf = q => ({ Dumbbell: 'd', Kettlebell: 'k', Cable: 'c', Plate: 'p', Band: 'e', Bodyweight: 'n', Suspension: 'n', Assisted: 'n', Timed: 'n', Cardio: 'n' })[q] || 'b';
const limb = (a, b, color, w) => `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${color}" stroke-width="${w}"/>`;
// A limb with its shaded side.
function solid(a, b, color, w) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let x = -(b[1] - a[1]) / d, y = (b[0] - a[0]) / d;
  if (x + y < 0) { x = -x; y = -y; }
  const move = ([p, q]) => [p + x * w * .28, q + y * w * .28];
  return limb(a, b, color, w) + limb(move(a), move(b), DARK, w * .44);
}
const part = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
/* HAIR */
// Super Saiyan hair: broad curved blades, each in flat pale yellow, gold and brown, lit from the top left.
const GOLD = { lit: '#fbf6ae', mid: '#d9a930', dark: '#6f3f0a' };
// One blade: near base, near curve, tip, far curve, far base. The near side is the lit one.
function blade([ax, ay, bx, by, tx, ty, cx, cy, dx, dy], line = .85) {
  const at = (p, q, k) => (p + (q - p) * k).toFixed(2), cut = (k, m) => `${at(ax, dx, k)} ${at(ay, dy, k)}Q${at(bx, cx, m)} ${at(by, cy, m)} ${tx} ${ty}`, back = (k, m) => `Q${at(bx, cx, m)} ${at(by, cy, m)} ${at(ax, dx, k)} ${at(ay, dy, k)}Z`;
  return `<path d="M${cut(0, 0)}${back(1, 1)}" fill="${GOLD.mid}" stroke-width="${line}"/><path d="M${cut(.1, .14)}${back(.5, .46)}" fill="${GOLD.lit}" stroke="none"/><path d="M${cut(.74, .72)}${back(.97, .95)}" fill="${GOLD.dark}" stroke="none"/>`;
}
const HAIR = {
  goku: {
    behind: [[-5, -4.5, -11, -4.5, -17.5, -2.5, -11, 1.5, -5.5, 2.5], [5, -4.5, 11, -4.5, 17.5, -2.5, 11, 1.5, 5.5, 2.5], [-3, -8, -10, -10, -17, -10.5, -12, -3.5, -5.5, -.5], [3, -8, 10, -10, 17, -10.5, 12, -3.5, 5.5, -.5],
      [-8, -4, -12, -11, -6.5, -20, -4, -14, -1, -7], [3, -7, 6, -13, 10.5, -19, 13, -11, 8.5, -3.5], [-4, -7, -4, -15, .5, -23.5, 9.5, -17, 7, -6], [-6.5, -1.5, -13, -8, -13.5, -17, -8, -13, -2.5, -7], [2.5, -7, 9, -12, 14.5, -16, 13, -8, 6.5, -1.5]],
    front: [[-6.2, -2.5, -8.5, -9.5, -3.5, -16, -2.5, -10, 1.2, -4], [-.6, -4, 2.5, -10, 7.5, -16.5, 9.5, -9, 6.2, -2.5]],
    over: [[-5.2, -4.8, -8, -1.8, -6.7, 3.2, -4.6, -.5, -2, -4.4], [5.4, -4.6, 7.6, -1.6, 6.6, 2.8, 4.8, -.6, 2.6, -4.5], [-4.6, -4.4, -5.4, -1.2, -4, 2, -2.2, -1.8, 1.3, -3.4], [.9, -3.5, 1.7, -1.4, 3.7, 1.3, 4.6, -2, 4.4, -4.8]],
    cap: 'M-6.5 -1C-8 -8-4 -10 0 -10S8 -8 6.500 -1L5 -4 1.200 -3.200-5 -4.200Z',
  },
  vegeta: {
    behind: [[-5.6, 1.5, -9, 1.6, -11, .4, -9, -1.5, -6, -2.5], [5.6, 1.5, 9, 1.6, 11, .4, 9, -1.5, 6, -2.5], [-6.2, .5, -11, -3.5, -13, -10.5, -8.5, -8, -4.5, -5], [4.5, -5, 8.5, -8, 13, -10.5, 11, -3.5, 6.2, .5], [-6.3, -2, -11, -9, -10, -16.500, -6, -12, -2.500, -7], [2.500, -7, 6, -12, 10.500, -16.500, 11, -9, 6.300, -2],
      [-5.500, -5, -8.500, -13, -5.500, -20.500, -2.500, -14, -.5, -7], [.5, -7, 3, -14, 7, -20.500, 8.500, -12, 5.500, -5], [-4, -7, -4.500, -16, .4, -24.500, 5.500, -16, 4, -7]],
    front: [[-5.400, -4.600, -8, -11.500, -6, -17, -2.500, -11.500, -1.500, -4.600], [1.500, -4.600, 3, -11.500, 6.600, -16.500, 8, -11, 5.400, -4.600], [-3.400, -5, -4.500, -12.500, -1.500, -19.500, .9, -11, .2, -2.500], [-.2, -2.500, .5, -11, 3, -18.500, 4.800, -12, 3.400, -5]],
    over: [], cap: 'M-6 -3.500C-6 -9-3 -11 0 -11S6 -9 6 -3.500L4.600 -5.800 0 -2.700-4.600 -5.800Z',
  },
};
const hairs = (list, line) => list.map(b => blade(b, line)).join('');
function fighterHead(who, line = .85) {
  const h = HAIR[who];
  return `${hairs(h.behind, line)}
    <path d="M-6 -4C-6.6 3-3.6 6.6 0 8 3.6 6.6 6.6 3 6 -4 5 -8.5-5 -8.5-6 -4Z" fill="${SKIN}" stroke-width="${line * 1.35}"/><path d="M${who === 'goku' ? '-6 -4L6 -4' : '4.600 -5.800L6 -4'}C6.6 3 3.6 6.6 0 8 2.6 5.2 4 2.6 4.4 .5${who === 'goku' ? 'L1.300 1.900 0 .4-1.300 1.900-5.900 .2' : ''}Z" fill="${DARK}" stroke="none"/>
    <path d="M-4.3 1.7L-1.4 2.5-2 3.6-3.8 3.3ZM4.3 1.7L1.4 2.5 2 3.6 3.8 3.3Z" fill="#fff" stroke="none"/><circle cx="-2.5" cy="2.7" r=".8" fill="#0f9fa8" stroke="none"/><circle cx="2.5" cy="2.7" r=".8" fill="#0f9fa8" stroke="none"/>
    <path d="M-4.8 .3L-1.1 1.8M4.8 .3L1.1 1.8" fill="none" stroke-width="1.5"/><path d="M-4.6 .1L-1.7 1.25M4.6 .1L1.7 1.25" fill="none" stroke="#f3cf4e" stroke-width=".55"/><path d="M-1.2 5.3L1.3 5.1" fill="none" stroke-width=".8"/>
    <path d="${h.cap}" fill="${GOLD.mid}" stroke="none"/>${hairs(h.front, line)}${hairs(h.over, line)}`;
}
// The same head from behind, for the body map.
const headBack = (who, line = .85) => `<path d="M-6 -5C-6.800 1-5.400 3.500-4.800 6.600L-2.700 4.600 0 8 2.700 4.600 4.800 6.600C5.400 3.500 6.800 1 6 -5Z" fill="${GOLD.mid}" stroke-width="${line}"/><path d="M1.500 -5L6 -5C6.600 1 5.300 3.400 4.700 5.800L2.700 4.200 .6 6.900Z" fill="${GOLD.dark}" stroke="none"/><path d="M-5.400 -5L-1.500 -5-2.700 3.600-4.600 5.200Z" fill="${GOLD.lit}" stroke="none"/>${hairs(HAIR[who].behind, line)}${hairs(HAIR[who].front.map(b => b.map((v, k) => k === 1 || k === 9 ? v + 3 : v)), line)}`;
// Ki aura in two flat tones.
const AURA = '<path d="M14 63C1 57-3 44 1 32L-5 23 4 24C2 14 7 8 8 0L16 8C19-1 26-4 31-12 35-5 41-2 45 7L54-1C55 8 61 14 60 24L68 22 63 33C68 46 63 57 50 63Z" fill="#ffcf2e" stroke="none"/><path d="M17 63C7 57 4 45 7 34L4 28 10 28C9 19 12 14 14 9L20 15C23 7 28 3 31-3 34 3 39 7 42 14L49 8C50 15 55 20 54 28L60 28 57 35C61 46 56 57 47 63Z" fill="#fff1a1" stroke="none"/>';
function drawFighter(pose, kit, who, gold, ink = 1.7) {
  const q = POSES[pose], c = SUIT[who], [hx, hy, tilt] = q.h, gear = g => typeof g === 'function' ? g(kit) : g, d = Math.hypot(q.p[0] - q.s[0], q.p[1] - q.s[1]);
  const u = [(q.p[0] - q.s[0]) / d, (q.p[1] - q.s[1]) / d], n = [-u[1], u[0]], W = q.side ? 6 : 8.6, w = q.side ? 4.6 : 5;
  const at = (o, a, b) => `${(o[0] + n[0] * a + u[0] * b).toFixed(1)} ${(o[1] + n[1] * a + u[1] * b).toFixed(1)}`;
  const legs = q.L.map(l => {
    const dir = q.side ? 1 : Math.sign(l[2][0] - 32) || 1, foot = [l[2][0] + 4 * dir, l[2][1] + .6], cuff = part(l[1], l[2], .48);
    return limb(l[0], l[1], INK, 7.4 + ink * 2) + limb(l[1], l[2], INK, 5.8 + ink * 2) + limb(l[2], foot, INK, 4.6 + ink * 2) + solid(l[0], l[1], c.suit, 7.4) + solid(l[1], cuff, c.suit, 5.8) + solid(cuff, l[2], c.boot, 5.8) + solid(l[2], foot, c.boot, 4.6);
  }).join('');
  const arms = q.A.map(a => limb(a[0], a[1], INK, 5.6 + ink * 2) + limb(a[1], a[2], INK, 4.6 + ink * 2) + solid(a[0], a[1], SKIN, 5.6) + solid(a[1], a[2], SKIN, 4.6) + limb(part(a[1], a[2], .55), part(a[1], a[2], .8), c.band, 4.8)
    + `<circle cx="${a[2][0]}" cy="${a[2][1]}" r="3" fill="${c.fist}" stroke="${INK}" stroke-width="${ink * .8}"/>`).join('');
  const armour = who === 'goku' ? `<path d="M${at(q.s, 4, -1)}L${at(q.s, 0, 5.5)} ${at(q.s, -4, -1)}Z" fill="${c.trim}"/>` : `<path d="M${at(q.s, W, -1)}L${at(q.s, W * .5, -1)} ${at(q.s, W * .75, 4)}ZM${at(q.s, -W, -1)}L${at(q.s, -W * .5, -1)} ${at(q.s, -W * .75, 4)}ZM${at(q.p, w * .7, -6)}L${at(q.p, -w * .7, -6)} ${at(q.p, -w * .7, -3.6)} ${at(q.p, w * .7, -3.6)}Z" fill="${c.trim}"/>`;
  const body = `M${at(q.s, W, -1)}L${at(q.s, W * .96, 5)} ${at(q.p, w, 0)} ${at(q.p, w * .9, 2.5)} ${at(q.p, -w * .9, 2.5)} ${at(q.p, -w, 0)} ${at(q.s, -W * .96, 5)} ${at(q.s, -W, -1)}Z`, clip = `c-${pose}-${kit}-${who}${gold ? 1 : 0}`, k = n[0] + n[1] > 0 ? 1 : -1;
  // On the body: its own shaded side, then contact shadows where the arms and chin sit against it.
  const shade = `<clipPath id="${clip}"><path d="${body}"/></clipPath><g clip-path="url(#${clip})"><path stroke="none" fill="${DARK}" d="M${at(q.s, W * .42 * k, -2)}L${at(q.p, w * .3 * k, 3)} ${at(q.p, W * 1.3 * k, 3)} ${at(q.s, W * 1.3 * k, -2)}Z"/>${q.A.map(a => `<path d="M${a[0][0] + 1.3} ${a[0][1] + 1.8}L${a[1][0] + 1.3} ${a[1][1] + 1.8}L${a[2][0] + 1.3} ${a[2][1] + 1.8}" stroke="${CONTACT}" stroke-width="${5.6 + ink * 2}"/>`).join('')}<ellipse cx="${hx + .8}" cy="${hy + 1.5}" rx="8" ry="9.500" fill="${CONTACT}" stroke="none"/></g>`;
  const low = [...q.L.map(l => l[2]), ...q.A.map(a => a[2]), q.p].filter(p => p[1] > 46).map(p => p[0]), feet = low.length ? [...low, q.p[0]] : [q.s[0], q.p[0]], mid = (Math.min(...feet) + Math.max(...feet)) / 2 + 3, wide = (Math.max(...feet) - Math.min(...feet)) / 2 + 9;
  const ground = `<g fill="rgba(14,14,44,.1)" stroke="none">${[1, .8, .6].map(z => `<ellipse cx="${mid}" cy="61.300" rx="${(wide * z).toFixed(1)}" ry="${(2.7 * z).toFixed(1)}"/>`).join('')}</g>`;
  return `<g fill="none" stroke="${INK}" stroke-width="${ink}" stroke-linecap="round" stroke-linejoin="round">${ground}${gold ? `<g transform="translate(${hx < 14 ? -4 : 0})">${AURA}</g>` : ''}${gear(q.back)}${legs}${limb(q.s, [hx, hy], INK, 4.4 + ink * 2)}${limb(q.s, [hx, hy], SHADE, 4.4)}<path d="${body}" fill="${c.chest}"/><g stroke="none">${armour}</g>${shade}<path d="M${at(q.p, w, 0)}L${at(q.p, -w, 0)}" stroke="${c.trim}" stroke-width="2.6" stroke-linecap="butt"/><g transform="translate(${hx} ${hy}) rotate(${tilt})">${fighterHead(who)}</g>${arms}${gear(q.front)}</g>`;
}
// Each drawing is made once and then reused, so long lists stay quick.
const drawnBox = document.body.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg')), drawn = new Set();
drawnBox.setAttribute('width', 0); drawnBox.setAttribute('height', 0); drawnBox.setAttribute('aria-hidden', 'true'); drawnBox.style.position = 'absolute';
function fighter(n, x, who, gold) {
  const pose = poseOf(n, x?.m), kit = kitOf(x?.q), id = `f-${pose}-${kit}-${who}${gold ? '-gold' : ''}`;
  if (!drawn.has(id)) { drawn.add(id); drawnBox.insertAdjacentHTML('beforeend', `<symbol id="${id}" viewBox="${POSES[pose].h[0] < 14 ? '-13 -8 78 78' : '-7 -13 78 78'}">${drawFighter(pose, kit, who, gold)}</symbol>`); }
  return `<svg class="art" aria-hidden="true"><use href="#${id}"/></svg>`;
}
