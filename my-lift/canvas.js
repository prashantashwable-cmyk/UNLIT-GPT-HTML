/* canvas.js: drawing on a card: letters that fit, pictures, the footer with the code to scan. All sizes are for a card 1080 wide. */
import { ROOT, t, CO, AIEC } from './ui.js';
import { drawQr } from './qr.js';
import { plateW } from './state.js';
/* the kind of card that is being drawn, and those on which a price stands */
export const now = { kind: '' }; const PRICED = ['lift', 'sqft', 'ride', 'notice', 'arch', 'job'], word = () => plateW(PRICED.includes(now.kind));
export { word as plateNow };

export const W = 1080, NAVY = '#0A2142', GOLD = '#FFC23D', INK = '#0C1D33', PAPER = '#FFFDF7';
const FACE = 'Anek, "Noto Sans Devanagari", system-ui, sans-serif';
export const F = (s, w = 800) => `${w} ${s}px ${FACE}`;
const store = {};
export const pic = n => store[n] || (store[n] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete store[n]; no(Object.assign(new Error('picture ' + n), { code: 'offline' })); }; i.src = n === 'icon' ? ROOT + 'icon.svg' : ROOT + 'img/' + n + '.webp'; }));
export const got = {};                                   // pictures that are here already, by name
/* waits for the letters and the pictures of a card. A missing letter file is no reason to stop: the phone has letters of its own */
export async function ready(names, words = '') { const [l] = await Promise.all([Promise.all(['icon', ...names].map(async n => { got[n] = await pic(n); })), document.fonts ? Promise.race([document.fonts.load('800 60px Anek', 'अ' + words), new Promise(r => setTimeout(r, 4000))]).catch(() => 0) : 0]); return l; }

/* writes text into a width. It gets smaller until it fits into the lines it may use; then it is cut. Gives back where the next line would start */
export function put(g, txt, x, y, o = {}) {
  const { s = 60, min = 26, max = 960, w = 800, c = NAVY, al = 'left', lines = 1, lh = 1.18, va = 'top' } = o; let z = s, rows;
  for (; ; z -= 2) { g.font = F(z, w); rows = wrap(g, String(txt), max); if (rows.length <= lines && rows.every(r => g.measureText(r).width <= max) || z <= min) break; }
  if (rows.length > lines) { rows = rows.slice(0, lines); let e = rows[lines - 1]; while (e && g.measureText(e + '…').width > max) e = e.slice(0, -1); rows[lines - 1] = e + '…'; }
  g.fillStyle = c; g.textAlign = al; g.textBaseline = 'alphabetic'; const h = z * lh, y0 = va === 'mid' ? y - rows.length * h / 2 : y;
  rows.forEach((r, i) => g.fillText(r, x, y0 + h * i + z * .93)); g.textAlign = 'left';
  return { y: y0 + h * rows.length, s: z, n: rows.length, w: Math.max(...rows.map(r => g.measureText(r).width)) };
}
function wrap(g, txt, max) { const out = []; for (const para of txt.split('\n')) { let r = ''; for (const word of para.split(' ')) { const q = r ? r + ' ' + word : word; if (r && g.measureText(q).width > max) { out.push(r); r = word; } else r = q; } out.push(r); } return out; }
const fits = (g, s, max, z) => { g.font = F(z, 780); return g.measureText(s).width <= max; };
export function rr(g, x, y, w, h, r, fill, line, lw = 4) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } }
export function grad(g, y0, y1, ...stops) { const q = g.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => q.addColorStop(Array.isArray(c) ? c[0] : i / (stops.length - 1), Array.isArray(c) ? c[1] : c)); return q; }
/* a picture by its middle and its foot */
export function stand(g, n, x, foot, h, turn = 0) { const i = got[n]; if (!i) return; const w = h * i.width / i.height; g.save(); g.translate(x, foot); g.rotate(turn); g.drawImage(i, -w / 2, -h, w, h); g.restore(); }
export function shade(g, x, y, w, h, a = .22) { g.save(); g.translate(x, y); g.scale(1, h / w); const q = g.createRadialGradient(0, 0, 0, 0, 0, w / 2); q.addColorStop(0, `rgba(8,24,52,${a})`); q.addColorStop(1, 'rgba(8,24,52,0)'); g.fillStyle = q; g.fillRect(-w / 2, -w / 2, w, w); g.restore(); }
/* words on a coloured plate; gives back its width */
export function plate(g, txt, x, y, o = {}) { const { s = 40, pad = 26, h = s * 1.7, bg = GOLD, c = '#1B1400', w = 760, al = 'left', max = 900 } = o; let z = s; g.font = F(z, w); while (g.measureText(txt).width > max - pad * 2 && z > 22) g.font = F(z -= 2, w); const tw = g.measureText(txt).width + pad * 2, x0 = al === 'center' ? x - tw / 2 : al === 'right' ? x - tw : x; rr(g, x0, y, tw, h, h / 2.6, bg); g.fillStyle = c; g.textBaseline = 'alphabetic'; g.fillText(txt, x0 + pad, y + h / 2 + z * .33); return tw; }

/* the two shapes of a card: for a group 4:5, for Status 9:16. On a Status the phone writes over the top and the bottom, so nothing important stands there */
export const FOOT = 236;
/* AIEC in the letters of the sign, k = their size (1 = 390 wide), in one colour */
export function letters(g, x, y, k, c) { g.save(); g.translate(x - 60 * k, y - 352 * k); g.scale(k, k); g.fillStyle = g.strokeStyle = c; g.lineWidth = 30; g.lineJoin = 'round'; g.fill(new Path2D(AIEC[0]), 'evenodd'); g.stroke(new Path2D(AIEC[1])); g.restore(); }
/* whose app: the sign, the company's name and a line under it. Gives back where the name ends */
export function mark(g, x, y, s, { c = '#fff', c2 = '#B9CDE8', sub = '', max = 700, z = Math.round(s * .235) * 2, lines = 1 } = {}) {
  g.drawImage(got.icon, x, y, s, s); const X = x + Math.round(s * 1.2), a = put(g, CO, X, y + s * .02, { s: z, w: 800, max: max - s * 1.2, c, min: 12, lines, lh: 1.06 }); if (sub) put(g, sub, X, a.y + s * .03, { s: Math.round(z * .4) * 2, w: 580, max: max - s * 1.2, c: c2, min: 12 }); return X + a.w;
}
export const shape = tall => ({ tall, H: tall ? 1920 : 1350, t: tall ? 168 : 48, b: tall ? 1520 : 1350 - FOOT });
export function foot(g, box, call, url, dark) {
  const y = box.b; g.fillStyle = dark || NAVY; g.fillRect(0, y, W, box.H - y); g.fillStyle = GOLD; g.fillRect(0, y, W, 7);
  rr(g, W - 36 - 196, y + 25, 196, 196, 22, '#fff'); drawQr(g, url, W - 36 - 196 + 12, y + 37, 172);
  const one = fits(g, call, 770, 44), z = y + (one ? 146 : 152); put(g, call, 48, y + (one ? 34 : 20), { s: 58, max: 770, w: 780, c: GOLD, lines: one ? 1 : 2, min: one ? 44 : 34, lh: 1.08 }); mark(g, 44, z - 4, 76, { max: 790, z: 38, sub: t('scan') });
  if (word()) { g.font = F(30, 580); plate(g, word(), 135 + g.measureText(t('scan')).width + 18, z + 39, { s: 23, pad: 12, h: 36, bg: '#FFD66B' }); }
}
/* card → JPEG file, ready before the finger comes down */
export const toFile = (cv, name) => new Promise((ok, no) => cv.toBlob(b => b ? ok(new File([b], name, { type: 'image/jpeg' })) : no(new Error('blob')), 'image/jpeg', .88));
