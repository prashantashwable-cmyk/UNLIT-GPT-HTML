/* qr.js: makes the square code that a phone's camera can read, on this phone, without any outside service.
   Text up to about 200 letters, repair level M: it still reads when 15% of it is dirty. */
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22], BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8];      // repair words in each block and the number of blocks, version 1 to 12
const raw = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v > 6) r -= 36; } return r; };
const room = v => (raw(v) >> 3) - ECC[v] * BLOCKS[v];
const mul = (a, b) => { let r = 0; for (let i = 7; i >= 0; i--) { r = (r << 1) ^ ((r >> 7) * 0x11d); r ^= ((b >> i) & 1) * a; } return r; };
function repair(data, n) {                                                                                             // the repair words of one block
  const g = new Array(n).fill(0); g[n - 1] = 1; let root = 1; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { g[j] = mul(g[j], root); if (j + 1 < n) g[j] ^= g[j + 1]; } root = mul(root, 2); }
  const out = new Array(n).fill(0); for (const b of data) { const f = b ^ out.shift(); out.push(0); g.forEach((c, i) => { out[i] ^= mul(c, f); }); } return out;
}
const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
const cache = new Map();
/* gives back a list of rows of true (dark) and false */
export function qr(text) {
  if (cache.has(text)) return cache.get(text);
  const bytes = [...new TextEncoder().encode(text)]; let v = 1; while (v <= 12 && bytes.length + (v > 9 ? 3 : 2) > room(v)) v++; if (v > 12) throw new Error('too long for a code');
  const bits = [], push = (n, len) => { for (let i = len - 1; i >= 0; i--) bits.push((n >> i) & 1); }, cap = room(v) * 8;
  push(4, 4); push(bytes.length, v > 9 ? 16 : 8); for (const b of bytes) push(b, 8); push(0, Math.min(4, cap - bits.length)); push(0, (8 - bits.length % 8) % 8); for (let p = 0xec; bits.length < cap; p ^= 0xec ^ 0x11) push(p, 8);
  const words = []; for (let i = 0; i < bits.length; i += 8) words.push(bits.slice(i, i + 8).reduce((a, b) => a << 1 | b, 0));
  /* into blocks, each with its repair words, then mixed */
  const nb = BLOCKS[v], el = ECC[v], all = raw(v) >> 3, short = nb - all % nb, len = Math.floor(all / nb), blocks = []; for (let i = 0, k = 0; i < nb; i++) { const d = words.slice(k, k + len - el + (i < short ? 0 : 1)); k += d.length; const e = repair(d, el); if (i < short) d.push(0); blocks.push(d.concat(e)); }
  const mix = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== len - el || j >= short) mix.push(b[i]); });
  /* the fixed patterns */
  const N = v * 4 + 17, m = Array.from({ length: N }, () => new Array(N).fill(false)), fix = Array.from({ length: N }, () => new Array(N).fill(false)), set = (x, y, d) => { m[y][x] = d; fix[y][x] = true; };
  for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const eye = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const r = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < N && y >= 0 && y < N) set(x, y, r !== 2 && r !== 4); } }; eye(3, 3); eye(N - 4, 3); eye(3, N - 4);
  if (v > 1) { const n = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, at = [6]; for (let p = N - 7; at.length < n; p -= step) at.splice(1, 0, p); at.forEach((x, i) => at.forEach((y, j) => { if (!(i === 0 && j === 0 || i === 0 && j === n - 1 || i === n - 1 && j === 0)) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); })); }
  const format = k => { let r = k; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 0x537); const b = (k << 10 | r) ^ 0x5412, bit = i => (b >> i & 1) === 1; for (let i = 0; i <= 5; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i)); for (let i = 0; i < 8; i++) set(N - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, bit(i)); set(8, N - 8, true); };
  format(0); if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >> 11) * 0x1f25); const b = v << 12 | r; for (let i = 0; i < 18; i++) { const d = (b >> i & 1) === 1, x = N - 11 + i % 3, y = Math.floor(i / 3); set(x, y, d); set(y, x, d); } }
  /* the words, up and down in pairs of columns */
  let i = 0; for (let right = N - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let k = 0; k < N; k++) for (let j = 0; j < 2; j++) { const x = right - j, y = (right + 1) & 2 ? k : N - 1 - k; if (!fix[y][x] && i < mix.length * 8) { m[y][x] = (mix[i >> 3] >> (7 - (i & 7)) & 1) === 1; i++; } } }
  const flip = f => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!fix[y][x] && f(x, y) === 0) m[y][x] = !m[y][x]; };
  /* the pattern that is easiest to read */
  const bad = () => { let p = 0, dark = 0; for (let a = 0; a < 2; a++) for (let y = 0; y < N; y++) { let run = 0, last = null, s = ''; for (let x = 0; x < N; x++) { const c = a ? m[x][y] : m[y][x]; s += c ? 1 : 0; if (c === last) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else { run = 1; last = c; } if (!a && c) dark++; } for (let q = s.indexOf('1011101'); q >= 0; q = s.indexOf('1011101', q + 1)) if (/^0{4}$/.test(s.slice(q - 4 < 0 ? 0 : q - 4, q).padStart(4, '0')) || /^0{4}$/.test(s.slice(q + 7, q + 11).padEnd(4, '0'))) p += 40; } for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3; return p + Math.floor(Math.abs(dark * 20 / (N * N) - 10)) * 10; };
  let best = 0, least = Infinity; for (let k = 0; k < 8; k++) { flip(MASK[k]); format(k); const p = bad(); if (p < least) { least = p; best = k; } flip(MASK[k]); } flip(MASK[best]); format(best);
  cache.set(text, m); return m;
}
/* draws it on a canvas, with the white edge every camera needs */
export function drawQr(g, text, x, y, size) {
  const m = qr(text), n = m.length + 4, u = size / n; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x, y, size, size, size * .06); g.fill(); g.fillStyle = '#0A2142';
  m.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i]) { let k = i; while (r[k + 1]) k++; g.fillRect(x + (i + 2) * u, y + (j + 2) * u, (k - i + 1) * u + .4, u + .4); i = k; } });
}
export const qrSvg = text => { const m = qr(text), n = m.length + 4; return `<svg viewBox="0 0 ${n} ${n}" class="qr" role="img" aria-label="QR"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#0A2142" d="${m.map((r, y) => r.map((d, x) => d ? `M${x + 2} ${y + 2}h1.02v1.02h-1.02z` : '').join('')).join('')}"/></svg>`; };
