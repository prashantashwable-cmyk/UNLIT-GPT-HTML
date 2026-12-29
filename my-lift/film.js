/* film.js: two short films, drawn on the phone: "Mom climbs Everest" from four numbers, and "from wall to lift" from the firm's own photos.
   A film is { secs, pics, frame(g, T), audio(out) }. The page plays exactly what the video holds. */
import { stairs, timesText, inr } from './engine.js';
import { $, t, bar, ic, mem, keep, esc, day, dayOf } from './ui.js';
import './words-cards.js';
import { S, PAGES, DO, strip, waB, busy, fail } from './state.js';
import { NAVY, GOLD, F, got, ready, put, rr, grad, stand, shade, plate } from './canvas.js';
import { link, send } from './share.js';
import { KIND, KALSU, M, nums } from './cards.js';
import { STEPS, TOP, FOOT } from './path.js';
import { VW, VH, DOOR, OCC, ease, pop, doorPics, doorScene, petals, sign, ding, tune, sound, record, canFilm, run } from './stage.js';
import { offer } from './door.js';

const fade = (g, a, c = '#fff') => { if (a > 0) { g.globalAlpha = Math.min(1, a); g.fillStyle = c; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; } };
/* ---------- 1: the stairs. Four numbers make the film ---------- */
const A = 4.8, B1 = 11.2, END = 17.4, SW = 58, SH = 36, N = 9, FH = SH * N;
function climb(g, T, o) {
  const fl = Math.min(o.floor, 4), p = Math.min(1, T / (A - .25)), at = p * fl * N, k = Math.min(fl * N, Math.floor(at)), f = at - k, up = i => { const q = Math.floor(i / N), r = i % N, d = q % 2 ? -1 : 1; return [VW / 2 + d * (r - (N - 1) / 2) * SW, -i * SH]; };
  const [x0, y0] = up(k), [x1, y1] = up(Math.min(fl * N, k + 1)), px = x0 + (x1 - x0) * ease(f), py = y0 + (y1 - y0) * ease(f * 1.6), cam = -at * SH, Y = y => y - cam + 860;
  g.fillStyle = grad(g, 0, VH, '#F7E6C8', '#EFCFA0'); g.fillRect(0, 0, VW, VH);
  for (let i = 0; i <= fl + 1; i++) { const y = Y(-i * FH); g.fillStyle = 'rgba(120,70,20,.13)'; g.fillRect(0, y - FH - 40, VW, 5); rr(g, i % 2 ? 52 : VW - 172, y - FH + 14, 120, 128, 10, '#BFE4FB', '#fff', 9); g.fillStyle = '#fff'; g.fillRect((i % 2 ? 52 : VW - 172) + 57, y - FH + 14, 6, 128); g.font = F(112, 800); g.fillStyle = 'rgba(120,70,20,.30)'; g.textAlign = 'center'; g.fillText(String(i), i % 2 ? VW - 110 : 110, y - 96); g.textAlign = 'left'; }
  const flight = (q, dark) => { for (let r = 0; r < N; r++) { const [x, y] = up(q * N + r), Yy = Y(y), d = q % 2 ? -1 : 1; g.fillStyle = dark ? '#D9B27C' : '#FFFDF7'; g.fillRect(x - SW / 2, Yy, SW + 1, 13); g.fillStyle = dark ? '#C39A62' : r % 2 ? '#E9C48A' : '#F1D3A1'; g.fillRect(x - SW / 2, Yy + 13, SW + 1, SH + 34); g.fillStyle = dark ? 'rgba(27,92,176,.35)' : '#1B5CB0'; g.fillRect(x - 3, Yy - 118, 6, 118); if (r) { const [a, b] = up(q * N + r - 1); g.strokeStyle = dark ? 'rgba(27,92,176,.35)' : '#1B5CB0'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, Y(b) - 118); g.lineTo(x, Yy - 118); g.stroke(); } if (r === N - 1) { g.fillStyle = dark ? '#D9B27C' : '#FFFDF7'; g.fillRect(d > 0 ? x : 0, Yy - SH + 2, d > 0 ? VW - x : x + SW / 2, 14); } } };
  const cur = Math.min(fl - 1, Math.floor(at / N)); for (let q = 0; q <= fl; q++) if (q !== cur && (q - cur) % 2) flight(q, true); for (let q = 0; q <= fl; q++) if (q === cur) flight(q); for (let q = cur + 2; q <= fl; q += 2) flight(q, false); for (let q = cur - 2; q >= 0; q -= 2) flight(q, false);
  const h = 330, bob = Math.abs(Math.sin(f * Math.PI)) * 14, d = cur % 2 ? -1 : 1, X = px, Yp = Y(py) + 8 - bob; shade(g, X, Y(py) + 6, 130, 24, .35); stand(g, `c_${o.who}_d`, X, Yp + h * .065, h, Math.sin(at * Math.PI) * .035 + d * .03); stand(g, 'b_can', X + d * 78, Yp - 40 + Math.sin(at * Math.PI) * 5, 118, Math.sin(at * Math.PI) * .12);
  for (let i = 0; i < 3; i++) { const q = (T * 1.5 + i / 3) % 1; g.globalAlpha = 1 - q; g.fillStyle = '#58B2F1'; g.beginPath(); g.ellipse(X - d * (44 + q * 44), Yp - 280 - q * 26 + q * q * 60, 6, 10, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  const two = T > A / 2, w = two ? t('fi_2', { f: o.floor, y: o.years }) : t('fi_1', { t: o.trips }); g.fillStyle = grad(g, 0, 330, 'rgba(10,33,66,.93)', 'rgba(10,33,66,.93)', 'rgba(10,33,66,0)'); g.fillRect(0, 0, VW, 330); const a = pop((two ? T - A / 2 : T) / .4); g.save(); g.translate(VW / 2, 120); g.scale(.8 + a * .2, .8 + a * .2); put(g, w, 0, 0, { s: 74, w: 800, max: 640, lines: 2, al: 'center', va: 'mid', c: two ? GOLD : '#fff', lh: 1.14 }); g.restore();
  plate(g, '↑ ' + inr(Math.round(stairs(o).m * ease(T / A) ** 2)).slice(1) + ' m', VW / 2, VH - 150, { s: 58, h: 100, al: 'center', bg: NAVY, c: '#fff' });
}
function peak(g, T, o) {
  const r = stairs(o), high = r.times >= 1, n = high ? r.times : r.m / KALSU, p = T - A, w = Math.min(1, p / 3.3), i = ease(w) * STEPS.length, k = Math.min(STEPS.length - 1, Math.floor(i)), all = [...STEPS, TOP], a = i < 1 && !k ? FOOT : all[k], b = all[k + 1], f = Math.min(1, i - k), x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, z = 1 + 1.35 * (1 - ease((w - .25) / .75)), Z = 1100 * z, cx = .5 + (x - .5) * (z - 1) / z * 1.05, X = VW / 2 - cx * Z, Y = 860 - (z > 1.02 ? .5 + (y - .5) * Math.min(1, (z - 1) * 1.6) : .5) * Z + (z - 1) * 40;
  g.fillStyle = grad(g, 0, VH, '#3E9DEB', '#9AD4FA', '#E9F5F0', '#F7F0D2'); g.fillRect(0, 0, VW, VH); g.drawImage(got.hills, -200 * z, Y + Z * .62, 1150 * z, 383 * z); g.drawImage(got.peak, X, Y, Z, Z); g.fillStyle = '#7CC06A'; if (Y + Z * .885 < VH) g.fillRect(0, Y + Z * .885, VW, VH);
  g.fillStyle = GOLD; for (let q = 0; q <= k; q++) { g.beginPath(); g.arc(X + STEPS[q][0] * Z, Y + STEPS[q][1] * Z - 5, Z / 230, 0, 7); g.fill(); }
  const h = Z * .18, px = X + x * Z, py = Y + y * Z + 4, top = w >= 1; if (top) { const u = pop((p - 3.3) / .35), fx = px + h * .44; g.strokeStyle = NAVY; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx, py); g.lineTo(fx, py - h * 1.05 * u); g.stroke(); const fl = Math.sin(T * 6) * 5; g.fillStyle = GOLD; g.beginPath(); g.moveTo(fx, py - h * 1.05 * u); g.lineTo(fx + h * .46, py - h * .9 * u + fl); g.lineTo(fx, py - h * .74 * u); g.fill(); }
  stand(g, `c_${o.who}_${top ? 'w' : 'd'}`, px, py + h * .065 - Math.abs(Math.sin(i * Math.PI)) * 6, h, top ? 0 : Math.sin(i * 3) * .04);
  if (top) { const q = p - 3.3, e = ease(q / .4); g.globalAlpha = e; let yy = put(g, t('s_who', { w: t('wn_' + o.who) }), VW / 2, 60, { s: 46, w: 700, max: 660, al: 'center' }).y; yy = put(g, t(high ? 's_ev' : 's_ka'), VW / 2, yy - 2, { s: 78, w: 820, max: 660, al: 'center' }).y; g.globalAlpha = 1; const c = Math.min(1, q / 1.5), v = n >= 10 ? String(Math.max(1, Math.floor(n * c * c))) : c < 1 ? timesText(Math.max(.1, n * c)) : timesText(n), s = c >= 1 ? 1 + .12 * Math.max(0, 1 - (q - 1.5) / .3) : 1; g.save(); g.translate(VW / 2, yy + 74); g.scale(s, s); plate(g, t('s_times', { n: v }), 0, -62, { s: 92, h: 126, w: 820, al: 'center', max: 620, pad: 34 }); g.restore(); if (q > 1.5) petals(g, q - 1.4, 60); }
}
export function stairFilm(o, url) {
  const dT = T => T - B1 - .35 + DOOR.ding - .1, board = { k: 'lift', h: t('fi_4'), l1: '', l2: '' };
  return { secs: END, pics: ['peak', 'hills', 'b_can', `c_${o.who}_d`, `c_${o.who}_w`, ...doorPics('lift')], audio: d => { tune(d, END); ding(d, A + 3.3); ding(d, B1 + .5); },
    frame(g, T) { if (T < A) { climb(g, T, o); fade(g, (T - A + .3) / .3); } else if (T < B1) { peak(g, T, o); fade(g, 1 - (T - A) / .3); fade(g, (T - B1 + .3) / .3); } else { doorScene(g, dT(T), board, T); sign(g, url, (T - B1 - 2.2) / .6, t('see_price')); fade(g, 1 - (T - B1) / .3); } } };
}

/* ---------- 2: from wall to lift. shots = [{ i: picture, w: words, d: day }] ---------- */
const TI = 2, SHOT = 1.9;
export function buildFilm(shots, name, url) {
  const D = TI + shots.length * SHOT, secs = D + 6.6, board = { k: 'key', h: name || t('hf_2'), l1: name ? t('hf_2') : '', l2: '' };
  return { secs, pics: ['r_site', 'cab6', ...doorPics('key')], audio: d => { tune(d, secs); ding(d, D + .3); },
    frame(g, T) {
      if (T < TI) { g.fillStyle = grad(g, 0, VH, '#0F356B', NAVY); g.fillRect(0, 0, VW, VH); const z = 1.15 + T * .05; g.save(); g.beginPath(); g.rect(0, 640, VW, 420); g.clip(); g.translate(VW / 2, 850); g.scale(z, z); g.drawImage(got.r_site, -525, -210, 1050, 420); g.restore(); const a = pop(T / .5); g.save(); g.translate(VW / 2, 380); g.scale(a, a); put(g, t('hf_1'), 0, 0, { s: 104, w: 820, max: 640, lines: 2, al: 'center', va: 'mid', c: GOLD, lh: 1.1 }); g.restore(); if (name) put(g, name, VW / 2, 540, { s: 48, w: 700, max: 640, al: 'center', c: '#fff' }); return; }
      if (T < D) { const k = Math.floor((T - TI) / SHOT), q = (T - TI) / SHOT - k, s = shots[k], i = s.i; g.fillStyle = NAVY; g.fillRect(0, 0, VW, VH); const z = 1.02 + q * .09, k1 = Math.max(VW / i.width, VH / i.height) * z; g.save(); g.filter = 'blur(26px) brightness(.7)'; g.drawImage(i, VW / 2 - i.width * k1 / 2, VH / 2 - i.height * k1 / 2, i.width * k1, i.height * k1); g.restore(); const k2 = Math.min(VW / i.width, 900 / i.height) * z, ox = (k % 2 ? 1 : -1) * (q - .5) * 26; g.drawImage(i, VW / 2 - i.width * k2 / 2 + ox, 600 - i.height * k2 / 2, i.width * k2, i.height * k2); g.fillStyle = grad(g, 940, VH, 'rgba(10,33,66,0)', 'rgba(10,33,66,.95)'); g.fillRect(0, 940, VW, VH); const y = put(g, s.w, VW / 2, 1080, { s: 66, w: 800, max: 640, al: 'center', c: '#fff', lines: 2 }).y; if (s.d) put(g, s.d, VW / 2, y - 4, { s: 40, w: 640, max: 640, al: 'center', c: GOLD }); const w = (VW - 80) / shots.length; for (let j = 0; j < shots.length; j++) { g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(40 + j * w, 44, w - 8, 7); g.fillStyle = GOLD; g.fillRect(40 + j * w, 44, (w - 8) * (j < k ? 1 : j === k ? q : 0), 7); } fade(g, 1 - q / .12); return; }
      doorScene(g, T - D + DOOR.ding - .4, board, T); sign(g, url, (T - D - 2.6) / .6, t('see_price')); fade(g, 1 - (T - D) / .3);
    } };
}
export const shotOf = (i, at, ms) => { const q = ms && day(dayOf(ms)); return { i, w: t({ check: 'st_check', rails: 'st_rails', doors: 'st_doors', motor: 'st_motor', tests: 'st_tests', lic: 'st_lic', draw: 'st_draw', gov: 'st_permit' }[at] || 'st_check'), d: q ? `${q.n} ${q.m}` : '' }; };

/* ---------- the page: plays at once, changes with the numbers, becomes a video or a link ---------- */
const R = { o: null, film: null, stop: null, t0: 0, off: false, seen: false };
KIND.film = { ...KIND.stairs, names: o => stairFilm(o, '').pics, text: o => t('tx_stairs', { w: t('wn_' + o.who) }), after: () => { if ($('#fv')) play(false); } };
const urlNow = () => link('film', KIND.film.write(R.o));
let mk = () => stairFilm(R.o, urlNow());                  // which film stands on the page: the stairs, or the lift of an order
async function play(loud) { const cv = $('#fv'); if (!cv) return; const f = R.film = mk(); await ready(f.pics, '₹0A↑'); if (R.film !== f || $('#fv') !== cv) return; R.stop && R.stop(); R.t0 = performance.now(); const pb = $('.playb'); if (pb) pb.hidden = true; if (loud) { const a = sound(); if (a) { dispatchEvent(new Event('mlvoice')); R.gain && R.gain.disconnect(); R.gain = a.createGain(); R.gain.connect(a.destination); f.audio(R.gain); } } R.stop = run(cv, g => { const T = (performance.now() - R.t0) / 1000; f.frame(g, Math.min(T, f.secs)); if (T > f.secs + .3) { R.stop(); if (pb) pb.hidden = false; } }); }
PAGES.film = {
  html(d) {
    const got1 = d ? KIND.film.read(d) : null; R.seen = !!got1; R.o = got1 || { ...S.stair }; M.kind = 'film'; M.o = R.o;
    return `${strip()}<div class="mk">${bar(1)}<div class="pad" style="padding-bottom:4px">${R.seen ? `<p class="gotit">${t('got_t')}</p>` : `<h1 class="h1">${t('i_film')}</h1>`}<div class="cardpic door"><canvas id="fv" width="${VW}" height="${VH}" role="img" aria-label="${KIND.film.text(R.o)}" data-do="playfilm"></canvas><button class="playb" data-do="playfilm" aria-label="${t('do_again')}" hidden>${ic('next')}</button></div></div></div>${R.seen ? `<div class="dock duo"><button class="b line" data-do="go" data-v="">${t('see_price')}</button><button class="b gold" data-do="go" data-v="film">${t('mine_b')}</button></div>` : `<div class="pad"><div id="form">${KIND.film.form(R.o)}</div><p class="mut sm" id="fimsg" hidden>${t('fi_no')}</p></div><div class="dock duo"><button class="b line" data-do="sendfilm">${t('fi_link')}</button><button class="b gold" data-do="mkfilm">${t('fi_make')}</button></div>`}`;
  },
  after: () => { mk = () => stairFilm(R.o, urlNow()); return play(false); }, leave: () => stopFilm()
};
export function stopFilm() { R.off = true; R.film = null; R.stop && R.stop(); if (R.gain) { R.gain.disconnect(); R.gain = null; } }
addEventListener('mlhear', () => { if (R.gain) { R.gain.disconnect(); R.gain = null; } });            // somebody listens to the explanation: the film goes on without sound
export function playThis(f) { mk = f; return play(false); }
Object.assign(DO, {
  playfilm: () => play(true), sendfilm: (v, b) => busy(b, () => send('film', KIND.film.text(R.o), urlNow())),
  mkfilm: (v, b) => busy(b, () => make(b, stairFilm(R.o, urlNow()), 'film', KIND.film.text(R.o), urlNow()))
});
/* makes the video in the time the film lasts; then one more tap sends it. b = the button that was pressed */
export async function make(b, film, kind, text, url) {
  if (!canFilm()) { const m = $('#fimsg'); if (m) m.hidden = false; return send(kind, text, url); }
  const was = b.innerHTML; R.off = false; $('.filmed')?.remove(); await ready(film.pics, '₹0A');
  try { const f = await record((g, T) => film.frame(g, T), film.secs, { audio: film.audio, progress: n => { b.textContent = t('fi_wait', { n }); }, stop: () => R.off }); if (f) offer(b, f, url, kind, text); } catch (e) { fail(e); } finally { b.innerHTML = was; }
}
/* for the tests: any moment of either film */
export async function testFrame(what, o) { const f = what === 'stairs' ? stairFilm(o, location.origin + '/my-lift/f/?d=0.3.4.15&r=abcdef') : buildFilm(await Promise.all(o.shots.map(async ([n, at]) => shotOf(await (await import('./canvas.js')).pic(n), at, 18e11))), o.name, location.origin + '/my-lift/?r=abcdef'); await ready(f.pics, '₹0A'); return f.frame; }
export { nums, mem, keep, esc, OCC, waB };
