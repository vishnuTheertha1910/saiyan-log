// Turns one Super Saiyan picture into his other forms by recolouring the gold hair and the eyes.
// shortcut: works on gold-haired pictures only; add real pictures of each form for anything else.
const FORMS = {
  base: { name: 'Base', glow: '#ff8a3c', eye: [40, 40, 46], hair: [[4, 4, 7], [16, 17, 23], [38, 41, 54], [92, 99, 122]] },
  ssj: { name: 'Super Saiyan', glow: '#ffc83d' },
  god: { name: 'Super Saiyan God', glow: '#ff4d5e', eye: [214, 30, 52], hair: [[24, 2, 9], [112, 10, 30], [206, 32, 60], [255, 150, 152]] },
  blue: { name: 'Super Saiyan Blue', glow: '#38c6ff', eye: [30, 150, 240], hair: [[2, 15, 40], [8, 76, 168], [38, 178, 242], [206, 247, 255]] },
  majin: { name: 'Majin', glow: '#f0a24a', eye: [60, 190, 190], hair: [[52, 26, 6], [176, 108, 22], [236, 184, 62], [255, 244, 190]] },
  ultra: { name: 'Ultra Instinct', glow: '#dfe7f5', eye: [176, 190, 210], hair: [[20, 22, 30], [104, 112, 128], [196, 204, 218], [255, 255, 255]] },
  ego: { name: 'Ultra Ego', glow: '#e45cff', eye: [232, 60, 214], hair: [[26, 4, 34], [116, 20, 128], [212, 56, 196], [255, 190, 240]] },
};
// The order each fighter reaches his forms in.
const ORDER = { goku: ['base', 'ssj', 'god', 'blue', 'ultra'], vegeta: ['base', 'ssj', 'god', 'blue', 'ego'] };
function hsv(r, g, b) { const v = Math.max(r, g, b), d = v - Math.min(r, g, b); let h = 0; if (d) h = v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, v ? d / v : 0, v / 255]; }
function recolour(source, form) {
  const c = document.createElement('canvas'); c.width = source.width; c.height = source.height;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(source, 0, 0);
  const F = FORMS[form]; if (!F.hair) return c;
  const img = x.getImageData(0, 0, c.width, c.height), d = img.data;
  const W = c.width, H = c.height, hair = new Uint8Array(W * H);
  for (let k = 0; k < W * H; k++) {
    const i = k * 4; if (!d[i + 3]) continue;
    const px = k % W / W, py = k / W / H, [h, s, v] = hsv(d[i], d[i + 1], d[i + 2]), face = px > .27 && px < .73 && py > .5 && py < .72;
    if (py > .68) continue;
    if (face ? (h >= 40 && h <= 72 && s > .4) || (h >= 46 && h <= 72 && s > .12) : (h >= 36 && h <= 72 && s > .1) || (h >= 18 && h < 36 && s > .45 && v < .62)) hair[k] = 1;
    else if (face && h > 165 && h < 215 && s > .35) for (let j = 0; j < 3; j++) d[i + j] = F.eye[j] * (.35 + v * .75);
  }
  for (let k = W + 1; k < W * H - W - 1; k++) {
    let n = 0; for (const o of [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1]) n += hair[k + o] & 1;
    if ((hair[k] & 1) && n < 3) hair[k] |= 2; // lone speck: leave it alone
    if (!(hair[k] & 1) && n > 5) hair[k] |= 4; // hole: fill it
  }
  for (let k = 0; k < W * H; k++) if ((hair[k] & 1 && !(hair[k] & 2)) || hair[k] & 4) {
    const i = k * 4, l = Math.min(.999, (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255), p = l * 3, a = Math.floor(p), q = p - a;
    for (let j = 0; j < 3; j++) d[i + j] = F.hair[a][j] + (F.hair[a + 1][j] - F.hair[a][j]) * q;
  }
  x.putImageData(img, 0, 0);
  return c;
}
