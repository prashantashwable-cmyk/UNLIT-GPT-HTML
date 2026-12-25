/* photo.js: a glass lift on a photo of your own building. The photo stays on the phone: only the finished picture goes out, and only when the person sends it. */
import { $, t, ic, ROOT } from './ui.js';
import './words-cards.js';
import { S } from './state.js';
import { W, got, shade, shape } from './canvas.js';
import { KIND, M, card, row, redo, drawCard } from './cards.js';

let pic = null, asked = false;                                                   // the person's photo, already made small
const SAMPLE = { x: .2185, y: .8096, u: .1007, n: 5 };                              // place and size are parts of the photo, so both shapes of the card show the same
const place = x => { const i = pic || got.street, k = Math.max(W / i.width, x.b / i.height), w = i.width * k, h = i.height * k; return { i, w, h, l: (W - w) / 2, up: (x.b - h) / 2 }; };
const small = async f => { const i = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); i.close && i.close(); return c; };
/* n floors: the foot with the door, glass in between, the cabin in the middle, the roof. u = height of one floor on the card */
function glass(g, x, foot, u, n) {
  const w = u * 560 / 528, X = x - w / 2; shade(g, x + u * .2, foot - u * .04, w * 1.7, u * .3, .38); let y = foot - u * 1.301; g.drawImage(got.g_base, X, y, w, u * 1.301); const mid = n - 2, cab = mid > 0 ? Math.ceil(mid / 2) - 1 : -1;
  for (let i = 0; i < mid; i++) { y -= u; g.drawImage(got[i === cab ? 'g_cab' : 'g_mid'], X, y, w, u + 1); } g.drawImage(got.g_top, X, y - u * 1.621, w, u * 1.622);
}
const pct = o => (o.u * 1000 - 30) / 3.2;
KIND.photo = {
  def: () => pic ? { x: .5, y: .86, u: .11, n: Math.max(2, S.lift.stops) } : { ...SAMPLE }, read: () => null, write: () => '', names: () => ['street', 'g_top', 'g_cab', 'g_mid', 'g_base'], call: () => t('ph_q'), text: () => t('tx_photo'),
  form: o => `<label class="b pale">${ic('cam')}${t('ph_b')}<input type="file" accept="image/*" data-photo="1" class="sr"></label><p class="mut sm" style="margin:8px 0 0">${t('dr_s')}</p>` + card(`<label class="sl"><p>${t('ph_sz')}</p><input type="range" min="30" max="350" step="1" value="${Math.round(o.u * 1000)}" data-size="1" style="--p:${pct(o)}%" aria-label="${t('ph_sz')}"></label>` + row('n', 'ph_fl', o.n, 2, 12)),
  more: () => `<button class="b gold" data-do="go" data-v="vnew">${t('ph_v')}</button>`,
  async file(f) { pic = await small(f); Object.assign(M.o, KIND.photo.def()); },
  after: () => { if (!asked) { asked = true; shared().catch(() => {}); } },
  draw(g, x, o) {
    const q = place(x); g.fillStyle = '#9AD0F5'; g.fillRect(0, 0, W, x.b); g.drawImage(q.i, q.l, q.up, q.w, q.h); g.save(); g.beginPath(); g.rect(0, 0, W, x.b); g.clip(); glass(g, q.l + o.x * q.w, q.up + o.y * q.h, o.u * q.h, o.n); g.restore();
  }
};
/* a photo that was shared from the gallery to the app waits in the cache of the service worker */
async function shared() { if (!('caches' in window)) return; const c = await caches.open('share-in'), at = ROOT + 'photo', r = await c.match(at); if (!r) return; await c.delete(at); await KIND.photo.file(await r.blob()); redo(); }

/* the finger moves the lift */
let grab = null; const quick = () => { const cv = $('#cv'); if (cv && M.kind === 'photo') drawCard(cv, 'photo', M.o, M.tall); };
document.addEventListener('pointerdown', e => { if (M.kind !== 'photo' || e.target.id !== 'cv') return; const k = W / e.target.getBoundingClientRect().width; grab = { id: e.pointerId, x: e.clientX, y: e.clientY, a: M.o.x, b: M.o.y, k, q: place(shape(M.tall)) }; e.target.setPointerCapture(e.pointerId); e.preventDefault(); });
document.addEventListener('pointermove', e => { if (!grab || e.pointerId !== grab.id) return; M.o.x = Math.max(.03, Math.min(.97, grab.a + (e.clientX - grab.x) * grab.k / grab.q.w)); M.o.y = Math.max(.15, Math.min(1, grab.b + (e.clientY - grab.y) * grab.k / grab.q.h)); if (!grab.on) { grab.on = 1; requestAnimationFrame(() => { if (grab) grab.on = 0; quick(); }); } });
for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, e => { if (grab && e.pointerId === grab.id) { grab = null; redo(); } });
document.addEventListener('input', e => { if (!e.target.dataset.size || M.kind !== 'photo') return; M.o.u = +e.target.value / 1000; e.target.style.setProperty('--p', pct(M.o) + '%'); quick(); });
document.addEventListener('change', async e => { const q = e.target; if (q.dataset.size && M.kind === 'photo') return redo(); if (!q.dataset.photo || !q.files[0]) return; try { await KIND.photo.file(q.files[0]); redo(); } catch { const { toast } = await import('./ui.js'); toast(t('e_pic')); } });
