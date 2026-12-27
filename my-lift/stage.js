/* stage.js: the moving pictures. The lift door that opens on a message, the sounds, and the recorder that makes a video on the phone itself.
   Every scene is a function of time, drawn on a canvas 720 × 1280: so the page, the video and the test show exactly the same. */
import { t } from './ui.js';
import { F, got, put, rr, stand, shade, mark, NAVY, GOLD } from './canvas.js';
import { drawQr } from './qr.js';

export const VW = 720, VH = 1280;
export const ease = p => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); }, pop = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2;
export const OCC = {                                       // who stands in the lift and what they bring
  house: { who: ['aai', 'baba'], th: 'b_diya', toran: 1 }, bhoomi: { who: ['ajoba', 'baba'], th: 't_tower', toran: 1 }, key: { who: ['me', 'baba'], th: 't_key' }, shop: { who: ['baba', 'aai'], th: 't_gift', toran: 1 },
  bday: { who: ['me', 'aaji'], th: 't_gift' }, news: { who: ['aaji', 'aai'], th: 'b_ladoo' }, lift: { who: ['ajoba', 'aaji'], th: 't_party' }, name: { who: ['aai', 'baba'], th: 't_home', toran: 1 }
};
export const doorPics = k => ['d_wall', 'd_in', 'd_l', 'd_r', 'd_toran', OCC[k].th, ...OCC[k].who.map(w => `c_${w}_w`)];
export const DOOR = { ding: 2.6, open: 2.8, shut: 1.4, talk: 4.4, end: 10 };
const BOX = { x: .195 * VW, y: .175 * VH, w: .61 * VW, h: .715 * VH }, COL = ['#FFC23D', '#F28C1A', '#E8452C', '#1D9A6C', '#D94F9A', '#FFF3D0'];
/* T = seconds after the button was pressed; below zero the lift is somewhere else. o = { k, h, l1, l2 } : occasion, headline, two lines */
export function doorScene(g, T, o, now = 0) {
  const c = OCC[o.k], q = ease((T - DOOR.open) / DOOR.shut), B = BOX; g.fillStyle = '#5B341B'; g.fillRect(0, 0, VW, VH); g.save(); g.beginPath(); g.rect(B.x, B.y, B.w, B.h); g.clip(); g.drawImage(got.d_in, B.x, B.y, B.w, B.h);
  if (q > 0) {
    const f = B.y + B.h - 46, h = 372; c.who.forEach((w, i) => { const x = B.x + B.w * (i ? .77 : .23); shade(g, x, f - 4, 170, 30, .3); stand(g, `c_${w}_w`, x, f + h * .065 + Math.abs(Math.sin((T + i * .4) * 3.2)) * -6 * (T < 9 ? 1 : 0), h); });
    const b = pop((T - DOOR.open - .9) / .6); if (b > 0) { shade(g, VW / 2, f + 14, 190, 30, .35); stand(g, c.th, VW / 2, f + 26, 196 * b); }
    const m = pop((T - DOOR.open - .45) / .6); if (m > 0) { const w = B.w - 34, H = o.l2 ? 376 : o.l1 ? 280 : 250, cx = VW / 2, cy = B.y + 34 + H / 2; g.save(); g.translate(cx, cy); g.scale(m, m); g.translate(-cx, -cy); g.save(); g.shadowColor = 'rgba(40,16,0,.45)'; g.shadowBlur = 26; g.shadowOffsetY = 12; rr(g, cx - w / 2, cy - H / 2, w, H, 26, '#FFFBEF'); g.restore(); rr(g, cx - w / 2 + 11, cy - H / 2 + 11, w - 22, H - 22, 18, null, '#D09A2E', 4);
      const n = o.l1 || o.l2; let y = cy - H / 2 + (n ? 34 : 60); y = put(g, o.h, cx, y, { s: 62, min: 30, w: 820, max: w - 54, lines: 2, al: 'center', c: '#8E1F2C', lh: 1.1 }).y + 12; if (o.l1) y = put(g, o.l1, cx, y, { s: 48, min: 24, w: 780, max: w - 54, lines: 2, al: 'center', lh: 1.12 }).y + 8; if (o.l2) put(g, o.l2, cx, y, { s: 34, min: 20, w: 640, max: w - 54, lines: 3, al: 'center', c: '#5A3B12', lh: 1.16 }); g.restore(); }
  }
  const k = B.w / 2, dx = k * q * .985; if (q < 1) { g.drawImage(got.d_l, 0, 0, got.d_l.width, got.d_l.height, B.x - dx, B.y, k, B.h); g.drawImage(got.d_r, 0, 0, got.d_r.width, got.d_r.height, B.x + k + dx, B.y, k, B.h); } g.restore();
  g.drawImage(got.d_wall, 0, 0, VW, VH); if (c.toran) g.drawImage(got.d_toran, 0, 0, VW, VW * 346 / 810);
  const at = T < 0 ? 0 : Math.min(3, Math.floor(T / .72)), go = T >= 0 && T < DOOR.ding, dy = VH * .1335; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFB43A'; g.shadowColor = 'rgba(255,160,30,.8)'; g.shadowBlur = 14; g.font = F(62, 800); g.fillText(String(at), VW / 2 + (go ? 22 : 0), dy + 4); if (go) { const u = (T * 2 % 1) * 12; g.beginPath(); g.moveTo(VW / 2 - 40, dy - 20 - u / 2); g.lineTo(VW / 2 - 18, dy + 14 - u / 2); g.lineTo(VW / 2 - 62, dy + 14 - u / 2); g.fill(); } g.shadowBlur = 0; g.textAlign = 'left';
  const bx = VW * .926, by = VH * .53, on = T >= 0 && T < DOOR.open; rr(g, bx - 36, by - 62, 72, 124, 16, '#D9DFE6', '#8E99A6', 3); if (T < 0) { const r = 36 + Math.abs(Math.sin(now * 2.4)) * 16; g.fillStyle = 'rgba(255,194,61,.45)'; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); } g.fillStyle = on || T < 0 ? GOLD : '#fff'; g.beginPath(); g.arc(bx, by, 25, 0, 7); g.fill(); g.strokeStyle = '#B87C00'; g.lineWidth = 4; g.stroke(); g.fillStyle = NAVY; g.beginPath(); g.moveTo(bx, by - 12); g.lineTo(bx + 11, by + 7); g.lineTo(bx - 11, by + 7); g.fill();
  const p = T - DOOR.open - .5; if (p > 0 && p < 5) petals(g, p);
}
export function petals(g, p, n = 80, top = -40) { let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const x = r() * VW, d = r() * 1.6, v = 420 + r() * 260, w = r() * 6, z = 9 + r() * 11, y = top + (p - d) * v; if (p < d || y > VH) { r(); continue; } g.save(); g.translate(x + Math.sin(p * 2 + w) * 34, y); g.rotate(w + p * 3); g.fillStyle = COL[i % 6]; g.beginPath(); g.ellipse(0, 0, z, z * (.3 + .4 * Math.abs(Math.cos(p * 4 + w))), 0, 0, 7); g.fill(); g.restore(); r(); } }
/* the company's sign in the corner of every picture of a film. cut = what the phone's screen cuts off at the side when the film fills it */
const corner = (f, cut = () => 0) => (g, T) => { f(g, T); g.save(); g.globalAlpha = .94; g.drawImage(got.icon, 20 + cut(), 20, 74, 74); g.restore(); };
/* the end of every video: whose app it is, and the code to scan. It lies over the lower wall */
export function sign(g, url, p, call) { const a = ease(p); if (a <= 0) return; const y = VH - 214 + (1 - a) * 230; g.fillStyle = NAVY; g.fillRect(0, y, VW, 260); g.fillStyle = GOLD; g.fillRect(0, y, VW, 6); rr(g, VW - 186, y + 22, 158, 158, 18, '#fff'); drawQr(g, url, VW - 176, y + 32, 138); put(g, call, 30, y + 22, { s: 42, w: 780, max: 480, lines: 2, c: GOLD, lh: 1.1 }); mark(g, 30, y + 130, 54, { max: 490, sub: t('app') }); }

/* ---------- sounds, made here: a ding, and a few soft notes under a film ---------- */
let ac = null;
export function sound() { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; if (!ac) ac = new C(); if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac; }
const tone = (a, out, f, at, len, vol, type = 'sine') => { const o = a.createOscillator(), v = a.createGain(); o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(vol, at + .012); v.gain.exponentialRampToValueAtTime(.0008, at + len); o.connect(v).connect(out); o.start(at); o.stop(at + len + .05); };
export function ding(out, at = 0) { const a = sound(); if (!a) return; const n = a.currentTime + at, d = out || a.destination; tone(a, d, 880, n, 1.1, .20); tone(a, d, 1318.500, n + .16, 1.5, .16); tone(a, d, 1760, n + .16, .9, .05); }
export function tune(out, secs) { const a = sound(); if (!a) return; const n = a.currentTime + .05, S = [261.630, 293.660, 329.630, 392, 440, 523.250], M = [0, 2, 3, 5, 4, 3, 2, 3, 0, 1, 2, 4, 3, 2, 1, 0]; for (let i = 0; i * .42 < secs - 1; i++) { const f = S[M[i % 16]]; tone(a, out, f, n + i * .42, .9, .10, 'triangle'); if (i % 4 === 0) tone(a, out, f / 2, n + i * .42, 1.8, .10); } }

/* ---------- the recorder ---------- */
const TYPES = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs="avc1.42E01E,mp4a.40.2"', 'video/mp4;codecs=avc1'];
/* only a kind of video that WhatsApp plays: MP4 with H.264. Everything else would arrive as a file nobody can open */
export const canFilm = () => { try { return typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream && (TYPES.find(x => MediaRecorder.isTypeSupported(x)) || ''); } catch { return ''; } };
export async function record(plain, secs, { audio, progress, type = canFilm(), stop = () => false } = {}) {
  const frame = corner(plain), cv = document.createElement('canvas'); cv.width = VW; cv.height = VH; const g = cv.getContext('2d'); frame(g, 0); const st = cv.captureStream(30), a = sound(); let dest = null;
  if (a && audio) { dest = a.createMediaStreamDestination(); dest.stream.getAudioTracks().forEach(q => st.addTrack(q)); }
  const rec = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 2600000 }), parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data); const done = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = e => no(e.error || new Error('recorder')); }); rec.start(500); if (dest) audio(dest);
  const t0 = performance.now(); await new Promise(ok => { const step = () => { const T = (performance.now() - t0) / 1000; if (T >= secs || stop()) return ok(); frame(g, T); if (progress) progress(Math.min(99, Math.round(T / secs * 100))); requestAnimationFrame(step); }; requestAnimationFrame(step); }); frame(g, secs);
  await new Promise(r => setTimeout(r, 120)); rec.stop(); await done; st.getTracks().forEach(q => q.stop()); if (stop()) return null; return new File([new Blob(parts, { type: 'video/mp4' })], 'AIEC-lift.mp4', { type: 'video/mp4' });
}
/* plays a scene on the page: frame(g, T) until end() says stop. Gives back a function that stops it */
export function run(cv, plain) { let on = true; const frame = corner(plain, () => Math.max(0, (VW - VH * cv.clientWidth / (cv.clientHeight || 1)) / 2)), g = cv.getContext('2d'), t0 = performance.now(); const step = now => { if (!on || !cv.isConnected) return; frame(g, (now - t0) / 1000); requestAnimationFrame(step); }; requestAnimationFrame(step); return () => { on = false; }; }
