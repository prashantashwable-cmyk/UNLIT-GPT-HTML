/* doorpic.js: the doors as moving pictures. Every picture is a function of the door (five letters, doorway.js) and of how far it is open (0 to 1),
   so the page, the card and the test show exactly the same. No picture files: metal, paint and glass are drawn here. */
import { WAY, PAINT, panels, beside } from './doorway.js';
import { got, rr, stand, shade, letters, F } from './canvas.js';

const TAU = Math.PI * 2, ease = p => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };
const sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
const across = (g, w, l) => { const q = g.createLinearGradient(0, 0, w, 0); l.forEach((c, i) => q.addColorStop(i / (l.length - 1), c)); return q; };
const down = (g, h, l) => { const q = g.createLinearGradient(0, 0, 0, h); l.forEach((c, i) => q.addColorStop(i / (l.length - 1), c)); return q; };
const STEEL = { s: ['#A9B2BB', '#E3E8ED', '#C2CAD2', '#F2F5F8', '#B7C0C8', '#DDE3E8', '#A3ACB6'], r: ['#6F8192', '#EEF4F8', '#90A3B4', '#FFFFFF', '#5E7284', '#C9D6E0', '#7E91A2'], g: ['#A3741B', '#F2D681', '#C39230', '#FFF1BC', '#AF7F22', '#E5C263', '#9A6D18'] };
const EDGE = { s: '#7D8893', r: '#51616F', g: '#7A5510' };

/* metal or paint over a whole surface */
function skin(g, w, h, m, c, seed = 3) {
  if (m === 'p') { g.fillStyle = PAINT[+c][1]; g.fillRect(0, 0, w, h); g.fillStyle = across(g, w, ['rgba(255,255,255,.16)', 'rgba(255,255,255,.02)', 'rgba(0,0,0,.03)', 'rgba(0,0,0,.14)']); g.fillRect(0, 0, w, h); g.fillStyle = down(g, h, ['rgba(255,255,255,.14)', 'rgba(255,255,255,0)', 'rgba(0,0,0,.09)']); g.fillRect(0, 0, w, h); return; }
  g.fillStyle = across(g, w, STEEL[m]); g.fillRect(0, 0, w, h);
  if (m === 'r') { g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.fillStyle = 'rgba(255,255,255,.34)'; for (const [a, b] of [[.1, .26], [.34, .4], [.7, .92]]) { g.beginPath(); g.moveTo(w * a, h); g.lineTo(w * b, h); g.lineTo(w * b + h * .34, 0); g.lineTo(w * a + h * .34, 0); g.fill(); } g.fillStyle = down(g, h, ['rgba(120,190,240,.20)', 'rgba(255,255,255,0)', 'rgba(150,110,60,.26)']); g.fillRect(0, 0, w, h); g.restore(); return; }
  let s = seed; for (let x = 0; x < w; x += 1.6) { s = s * 16807 % 2147483647; g.fillStyle = s % 2 ? `rgba(255,255,255,${(s % 97) / 620})` : `rgba(40,54,68,${(s % 89) / 900})`; g.fillRect(x, 0, 1, h); }      // the brushed lines
}
/* where the glass sits in a panel of w × h */
const pane = (gl, w, h, way) => { const one = way === 'w'; return gl === 's' ? [w * (one ? .4 : .36), h * .2, w * (one ? .2 : .28), h * .3] : gl === 'h' ? [w * .16, h * .08, w * .68, h * .43] : gl === 'f' ? [w * .1, h * .05, w * .8, h * .88] : null; };
/* one panel as a picture that stays the same while the door moves. inner = the side where the hand takes it: 1 right, -1 left */
const store = new Map();
function panelPic(s, w, h, inner) {
  const key = [s, Math.round(w), Math.round(h), inner].join(); if (store.has(key)) return store.get(key); if (store.size > 90) store.clear();
  const [way, m, gl, c] = s, cv = sheet(w, h), g = cv.getContext('2d'), W = cv.width, H = cv.height, dark = m === 'p' ? 'rgba(0,0,0,.34)' : EDGE[m], z = H / 640; skin(g, W, H, m, c, 7 + W);
  if (m === 'p' && gl !== 'f') { g.strokeStyle = 'rgba(0,0,0,.10)'; g.lineWidth = Math.max(1, 2 * z); g.strokeRect(W * .09, H * .03, W * .82, H * .94); g.strokeStyle = 'rgba(255,255,255,.22)'; g.strokeRect(W * .09 + 2 * z, H * .03 + 2 * z, W * .82, H * .94); }
  const q = pane(gl, W, H, way); if (q) {
    const r = Math.min(9 * z + 2, q[2] / 3), f = Math.max(2, 7 * z); rr(g, q[0] - f, q[1] - f, q[2] + 2 * f, q[3] + 2 * f, r + f, m === 'p' ? 'rgba(20,28,36,.62)' : dark); g.save(); g.globalCompositeOperation = 'destination-out'; rr(g, ...q, r, '#000'); g.restore();
    g.save(); g.beginPath(); g.roundRect(...q, r); g.clip(); g.fillStyle = 'rgba(176,218,242,.26)'; g.fillRect(...q); g.fillStyle = 'rgba(255,255,255,.34)'; for (const [a, b] of [[.05, .3], [.42, .52]]) { g.beginPath(); g.moveTo(q[0] + q[2] * a - q[3] * .1, q[1] + q[3]); g.lineTo(q[0] + q[2] * b - q[3] * .1, q[1] + q[3]); g.lineTo(q[0] + q[2] * b + q[3] * .28, q[1]); g.lineTo(q[0] + q[2] * a + q[3] * .28, q[1]); g.fill(); } g.restore();
  }
  if (!WAY[way].auto) { const x = inner > 0 ? W - 26 * z : 14 * z, y = H * .54; rr(g, x, y, 12 * z, H * .13, 6 * z, m === 'g' ? '#7A5510' : '#2E3A46'); rr(g, x + 2 * z, y + 2 * z, 4 * z, H * .13 - 4 * z, 2 * z, 'rgba(255,255,255,.55)'); }
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, 0, Math.max(1, 2 * z), H); g.fillStyle = dark; g.fillRect(W - Math.max(1, 2.5 * z), 0, Math.max(1, 2.5 * z), H); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, H - 5 * z, W, 5 * z); store.set(key, cv); return cv;
}
/* the cabin behind the door: light, back wall with a mirror, handrail, floor */
function cabin(g, x, y, w, h, who) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#C9D3DD'; g.fillRect(x, y, w, h); const a = w * .15, t = h * .07, b = h * .86; g.save(); g.translate(x, y);
  g.fillStyle = across(g, w, ['#9EABB8', '#D7DEE5', '#D7DEE5', '#97A4B1']); g.fillRect(0, 0, w, h); g.fillStyle = down(g, h, ['#F7F9FB', '#DCE3EA', '#C6D0DA']); g.fillRect(a, t, w - 2 * a, b - t); g.fillStyle = 'rgba(90,108,126,.35)'; for (const p of [a, w / 2, w - a]) g.fillRect(p - 1, t, 2, b - t);
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w - a, t); g.lineTo(a, t); g.fill(); g.fillStyle = '#FFE9A6'; g.beginPath(); g.moveTo(w * .24, 0); g.lineTo(w * .76, 0); g.lineTo(w * .7, t * .8); g.lineTo(w * .3, t * .8); g.fill();
  g.fillStyle = down(g, h, ['#6D7C8B', '#4D5C6C', '#8A97A4']); g.beginPath(); g.moveTo(a, b); g.lineTo(w - a, b); g.lineTo(w, h); g.lineTo(0, h); g.fill(); const q = across(g, w, ['#BFE0F5', '#EAF6FD', '#A9D2EC']); rr(g, a + w * .1, h * .15, w - 2 * a - w * .2, h * .36, w * .02, q, '#8FA9BD', Math.max(1, w * .008)); rr(g, a + w * .03, h * .575, w - 2 * a - w * .06, h * .017, h * .008, '#6E7C8A');
  const l = g.createRadialGradient(w / 2, 0, 0, w / 2, 0, h * .8); l.addColorStop(0, 'rgba(255,243,200,.5)'); l.addColorStop(1, 'rgba(255,243,200,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.restore();
  who.forEach((n, i) => { if (!got[n]) return; const X = x + w * (who.length > 1 ? i ? .7 : .32 : .5); shade(g, X, y + h * .945, w * .5, h * .035, .45); stand(g, n, X, y + h * .955, h * .62); }); g.restore();
}
/* a panel that turns on its hinge towards us: thin upright strips, each a little higher the nearer it comes */
function swing(g, im, x, y, w, h, turn, q) {
  const A = q * 1.36, wide = Math.cos(A), near = Math.sin(A), N = 44; for (let i = 0; i < N; i++) { const u = i / N, v = (i + 1) / N, k = 1 + near * u * .22, X = x + (turn < 0 ? u : 1 - v) * w * wide + (turn < 0 ? 0 : w * (1 - wide)), H = h * k; g.drawImage(im, (turn < 0 ? u : 1 - v) * im.width, 0, im.width / N, im.height, X, y - (H - h) * .3, w * wide / N + .8, H); }
  if (A > .02) { g.save(); g.fillStyle = `rgba(0,0,0,${.2 * near})`; g.beginPath(); const e = turn < 0 ? x + w * wide : x + w * (1 - wide), b = turn < 0 ? x : x + w, H = h * .22 * near; g.moveTo(b, y); g.lineTo(e, y - H * .3); g.lineTo(e, y + h + H * .7); g.lineTo(b, y + h); g.fill(); g.restore(); }
}
/* the collapsible gate: upright channels with crossing bars that fold together */
function gate(g, x, y, w, h, m, c, turn, q) {
  const N = 9, span = w * (1 - .8 * q), d = span / (N - 1), L = Math.hypot(w / (N - 1), h / 5.2), rise = Math.sqrt(Math.max(1, L * L - d * d)), at = i => turn < 0 ? x + d * i : x + w - d * i, col = m === 'p' ? PAINT[+c][1] : STEEL[m][1], dark = m === 'p' ? 'rgba(0,0,0,.45)' : EDGE[m], u = Math.max(1.4, w * .013); g.save(); g.lineCap = 'round';
  for (const [c1, k] of [[dark, 1.9], [col, 1]]) { g.strokeStyle = c1; g.lineWidth = u * k; g.beginPath(); for (let i = 0; i < N - 1; i++) for (let r = 0; r < 4; r++) { const Y = y + h * (.13 + r * .235), a = at(i), b = at(i + 1); g.moveTo(a, Y - rise / 2); g.lineTo(b, Y + rise / 2); g.moveTo(a, Y + rise / 2); g.lineTo(b, Y - rise / 2); } g.save(); g.beginPath(); g.restore(); }
  g.save(); g.beginPath(); g.rect(x - u * 2, y, w + u * 4, h); g.clip(); for (const [c1, k] of [[dark, 1.9], [col, 1]]) { g.strokeStyle = c1; g.lineWidth = u * k; g.beginPath(); for (let i = 0; i < N - 1; i++) for (let r = 0; r < 4; r++) { const Y = y + h * (.13 + r * .235), a = at(i), b = at(i + 1); g.moveTo(a, Y - rise / 2); g.lineTo(b, Y + rise / 2); g.moveTo(a, Y + rise / 2); g.lineTo(b, Y - rise / 2); } g.stroke(); } g.restore();
  for (let i = 0; i < N; i++) { const p = at(i), k = i === N - 1 ? 2.2 : 1.3; g.fillStyle = dark; g.fillRect(p - u * k, y, u * k * 2, h); g.fillStyle = col; g.fillRect(p - u * k + 1, y, u * k * 2 - 2, h); } rr(g, at(N - 1) - u * 3, y + h * .5, u * 6, h * .13, u * 2, '#2E3A46'); g.restore();
}
/* the whole picture in the box [x, y, w, h]: landing wall, frame, floor sign, button, door open by q.
   o = { who: pictures of people inside, floor: what the sign shows, up: arrow of the sign, ghost: where the panels go inside the wall, hand: a hand pulls, name: the company's sign and AIEC over the door, wide: how much of the box the door may take (0.5 when nothing is said) } */
export function doorPic(g, [x, y, w, h], s, q, o = {}) {
  const [way, m, , c, side] = s, K = WAY[way], fl = y + h * .915, H = h * .72, D = Math.min(H * .47, w * (o.wide || .5)), L = x + w / 2 - D / 2, T = fl - H, fr = Math.max(3, D * .075), z = H / 640; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  /* wall and floor */
  g.save(); g.translate(x, y); g.fillStyle = down(g, h, ['#FBF3E4', '#F3E6CF', '#E9D7B9']); g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(150,112,60,.12)'; for (let i = 1; i < 6; i++) g.fillRect(w * i / 6, 0, 1.5, h); g.fillRect(0, h * .32, w, 1.5); g.fillRect(0, h * .62, w, 1.5); g.fillStyle = down(g, h, ['#B8A98F', '#8F7F66']); g.fillRect(0, fl - y, w, h); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, fl - y, w, 2); g.restore();
  /* the cabin, only seen through the opening */
  g.fillStyle = '#26313D'; g.fillRect(L, T, D, H); cabin(g, L, T, D, H, o.who || []);
  if (way === 'w') { const p = Math.min(1, q / .34) * D / 2, im = panelPic('csn0l', D / 2, H, 0); g.save(); g.beginPath(); g.rect(L, T, D, H); g.clip(); g.globalAlpha = 1; g.drawImage(im, L - ease(p / (D / 2)) * D / 2, T); g.drawImage(im, L + D / 2 + ease(p / (D / 2)) * D / 2, T); g.fillStyle = 'rgba(10,22,36,.16)'; g.fillRect(L, T, D, H); g.restore(); }      // a swing door: first the cabin's own door opens by itself
  const Q = way === 'w' ? ease((q - .3) / .7) : q, list = panels(way, side), pw = p => (p.b - p.a) * D, X = p => L + (p.a + p.go * Q) * D;
  /* inside the wall: where the panels go */
  if (o.ghost && K.n) { g.save(); g.setLineDash([7 * z + 2, 6 * z + 2]); for (const p of list) if (Math.abs(p.go) * Q > .04) { const a = X(p), out = p.go < 0; g.globalAlpha = .55 * Math.min(1, Q * 3); g.save(); g.beginPath(); out ? g.rect(x, T, L - fr - x, H) : g.rect(L + D + fr, T, w, H); g.clip(); g.fillStyle = 'rgba(29,111,216,.13)'; g.fillRect(a, T, pw(p), H); g.strokeStyle = '#1D6FD8'; g.lineWidth = Math.max(1.4, 2.4 * z); g.strokeRect(a, T + 2, pw(p), H - 4); g.restore(); } g.restore(); }
  if (K.n) { g.save(); g.beginPath(); g.rect(L, T, D, H); g.clip(); for (const p of [...list].sort((a, b) => b.lane - a.lane).reverse()) { const a = X(p); g.fillStyle = 'rgba(0,0,0,.26)'; g.fillRect(p.go < 0 ? a + pw(p) : a - 5 * z, T, 5 * z, H); g.drawImage(panelPic(s, pw(p), H, p.go < 0 ? 1 : -1), a, T, pw(p), H); } g.fillStyle = down(g, H * 3, ['rgba(0,0,0,.24)', 'rgba(0,0,0,0)']); g.fillRect(L, T, D, 14 * z); g.restore(); }
  /* the frame, in the door's own metal */
  const jamb = (a, b, e, f) => { const j = sheet(e, f), k = j.getContext('2d'); skin(k, j.width, j.height, m, c, 11); g.drawImage(j, a, b, e, f); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = Math.max(1, 1.6 * z); g.strokeRect(a, b, e, f); }; jamb(L - fr, T - fr, fr, H + fr); jamb(L + D, T - fr, fr, H + fr); jamb(L - fr, T - fr, D + 2 * fr, fr); g.fillStyle = '#6C7884'; g.fillRect(L - fr, fl - 2, D + 2 * fr, 7 * z + 2);
  if (way === 'w') swing(g, panelPic(s, D, H, side === 'r' ? -1 : 1), L, T, D, H, list[0].turn, Q); if (way === 'k') gate(g, L, T, D, H, m, c, list[0].turn, Q);
  /* the sign over the door and the button beside it */
  const sw = D * .5, sh = h * .062, sx = L + D / 2 - sw / 2, sy = T - fr - sh - h * .022; rr(g, sx, sy, sw, sh, sh * .22, '#0A2142', '#C8D0D8', Math.max(1, 2 * z)); g.fillStyle = '#FFC23D'; g.font = F(sh * .72, 800); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(o.floor ?? 2), sx + sw * .66, sy + sh * .55); const ar = sh * .24, ax = sx + sw * .3, ay = sy + sh / 2; g.globalAlpha = o.up === false ? .3 : 1; g.beginPath(); g.moveTo(ax, ay - ar); g.lineTo(ax + ar, ay + ar * .8); g.lineTo(ax - ar, ay + ar * .8); g.fill(); g.globalAlpha = 1; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const bx = L + D + fr + D * (side === 'r' && K.n || K.both ? .2 : .16), by = T + H * .5, bw = D * .13; rr(g, bx - bw / 2, by - bw, bw, bw * 2, bw * .22, '#EEF2F5', '#8D99A5', Math.max(1, 2 * z)); g.fillStyle = q > .02 && q < .98 ? '#FFC23D' : '#fff'; g.beginPath(); g.arc(bx, by, bw * .3, 0, TAU); g.fill(); g.strokeStyle = '#B87C00'; g.lineWidth = Math.max(1, 2 * z); g.stroke();
  if (o.name) { const k = D * .36 / 390, i = got.icon ? h * .07 : 0, a = L + D / 2 - (i * 1.2 + 390 * k) / 2; if (i) g.drawImage(got.icon, a, sy - h * .078, i, i); letters(g, a + i * 1.2, sy - h * .075 + Math.max(0, h * .064 - 126 * k) / 2, k, '#0B3A78'); } g.restore();
}
/* the same door from above: the cut wall, the panels, and where they go. Box [x, y, w, h] */
export function topPic(g, [x, y, w, h], s, q) {
  const [way, m, , c, side] = s, K = WAY[way], D = w * .36, L = x + w / 2 - D / 2, wall = h * .34, y0 = y + h * .1, [bl, br] = beside(way, side), col = m === 'p' ? (+c === 2 || +c === 0 ? '#B9A06A' : PAINT[+c][1]) : m === 'g' ? '#C8922B' : '#5E7284', Q = way === 'w' ? ease((q - .3) / .7) : q; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const cut = (a, b) => { if (b - a < 2) return; g.save(); g.beginPath(); g.rect(a, y0, b - a, wall); g.clip(); g.fillStyle = '#E4E9EF'; g.fillRect(a, y0, b - a, wall); g.strokeStyle = '#A9B7C6'; g.lineWidth = 1.4; g.beginPath(); for (let i = a - wall; i < b; i += 9) { g.moveTo(i, y0 + wall); g.lineTo(i + wall, y0); } g.stroke(); g.restore(); g.strokeStyle = '#0A2142'; g.lineWidth = 2; g.strokeRect(a, y0, b - a, wall); }; cut(x + 2, L); cut(L + D, x + w - 2);
  const t = Math.max(4, h * (K.n === 3 ? .062 : .085)), lane = i => y0 + wall - t * 1.35 * (K.n || 1) - 3 + i * t * 1.35; if (K.n) { if (bl) { g.fillStyle = '#fff'; g.fillRect(L - bl * D - 3, lane(0) - 2, bl * D + 3, t * 1.35 * K.n + 3); } if (br) { g.fillStyle = '#fff'; g.fillRect(L + D, lane(0) - 2, br * D + 3, t * 1.35 * K.n + 3); } }
  if (K.n) for (const p of panels(way, side)) { rr(g, L + (p.a + p.go * Q) * D + 1, lane(p.lane), (p.b - p.a) * D - 2, t, 2, col, '#0A2142', 1.4); }
  else if (way === 'w') { const r = side === 'r', A = Q * 1.5, hx = r ? L + D : L, d = r ? -1 : 1, hy = y0 + wall - t; g.strokeStyle = 'rgba(29,111,216,.55)'; g.setLineDash([5, 5]); g.lineWidth = 1.8; g.beginPath(); if (r) g.arc(hx, hy, D, Math.PI - 1.5, Math.PI); else g.arc(hx, hy, D, 0, 1.5); g.stroke(); g.setLineDash([]); g.strokeStyle = '#0A2142'; g.lineWidth = t + 2.4; g.lineCap = 'round'; const e = [hx + d * Math.cos(A) * D, hy + Math.sin(A) * D]; g.beginPath(); g.moveTo(hx, hy); g.lineTo(...e); g.stroke(); g.strokeStyle = col; g.lineWidth = t; g.beginPath(); g.moveTo(hx, hy); g.lineTo(...e); g.stroke(); }
  else { const N = 9, sp = D * (1 - .8 * Q), r = side === 'r'; for (let i = 0; i < N; i++) { const a = r ? L + D - sp * i / (N - 1) : L + sp * i / (N - 1); rr(g, a - 2, y0 + wall - t * 1.6, 4, t * 1.6, 1, col, '#0A2142', 1); } }
  g.restore();
}
/* the film of a door: shut, open, shut again. Seconds → how far it is open, and in which part of the film it is */
export const LOOP = 6.4;
export function at(T, way) { const u = ((T % LOOP) + LOOP) % LOOP, go = WAY[way].auto ? 1.7 : 2; return u < .9 ? 0 : u < .9 + go ? ease((u - .9) / go) : u < LOOP - go - .1 ? 1 : 1 - ease((u - (LOOP - go - .1)) / go); }
