/* selfie.js: a selfie for an enquiry, for those who want to send one. Nobody has to: every page and every enquiry works without it. The picture stays on this phone; only an enquiry sends it, with a yes (ask.js).
   First the phone's own camera inside the page. Where that is refused or missing, the camera program of the phone (a file field) does it, and "Back" leads on without a picture. */
import { $, t, ic, brand, toast, ROOT, DEMO } from './ui.js';
import { app, DO } from './state.js';
import './words-selfie.js';
const look = new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = ROOT + 'selfie.css'; l.onload = l.onerror = ok; document.head.append(l); });
const KEY = 'mylift-me', SIDE = 480; let film = null, face = '', way = 'ask', word = '', then = null, turn = 0, open = false;        // open: the camera page stands
/* the picture of this visit; from the phone's memory after a reload, or nothing (a private window forgets it) */
let last = ''; export const mine = () => { if (last) return last; try { const s = localStorage.getItem(KEY) || ''; return /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s) ? s : ''; } catch { return ''; } };
const dark = () => { turn++; if (film) for (const x of film.getTracks()) x.stop(); film = null; };

function show(w = way, say = '') {
  way = w; word = say; const ring = { ask: `<span class="sfi">${ic('cam')}</span>`, live: '<video id="sfv" autoplay playsinline muted></video>', ok: `<img src="${face}" alt="${t('sf_alt')}">` }[way === 'file' ? 'ask' : way];
  const field = key => `<label class="b gold">${ic('cam')}${t(key)}<input id="sff" type="file" accept="image/*" capture="user" class="sr"></label>`;
  app.innerHTML = `<div class="sf"><header class="bar"><button class="ic" data-do="sfback" aria-label="${t('back')}">${ic('back')}</button><span class="brand">${brand(t('app'))}</span></header>
    <h1>${t(way === 'ok' ? 'sf_t2' : 'sf_t')}</h1><div class="sfr">${ring}</div><p class="sfe" role="alert"${word ? '' : ' hidden'}>${word ? t(word) : ''}</p>
    ${way === 'ask' ? `<button class="b gold" data-do="sfopen">${ic('cam')}${t('sf_open')}</button>` : way === 'file' ? field('sf_file') : way === 'live' ? `<button class="b gold" data-do="sfsnap">${ic('cam')}${t('sf_snap')}</button>` : `<button class="b gold" data-do="sfin">${ic('tick')}${t('sf_in')}</button><button class="b pale" data-do="sfmore">${t('sf_more')}</button>`}${way === 'ok' ? '' : `<button class="b line" data-do="sfback">${t('sf_not')}</button>`}
    <ul class="sfl"><li>${ic('lock')}<span>${t('sf_1')}</span></li><li>${ic('cross')}<span>${t('sf_2')}</span></li><li>${ic('tick')}<span>${t('sf_3')}</span></li></ul></div>`;
  const v = $('#sfv'); if (v) { v.srcObject = film; v.play().catch(() => {}); } const f = $('#sff'); if (f) f.onchange = () => f.files[0] && take(f.files[0]);
}
/* the middle of the picture, square, small. A picture that is all one colour (a finger on the lens, a dark room) is not taken. mirror: as the person saw it */
function cut(from, w, h, mirror) {
  const c = document.createElement('canvas'), s = Math.min(w, h); c.width = c.height = SIDE; const g = c.getContext('2d', { willReadFrequently: true }); if (mirror) { g.translate(SIDE, 0); g.scale(-1, 1); } g.drawImage(from, (w - s) / 2, (h - s) / 2, s, s, 0, 0, SIDE, SIDE);
  const d = g.getImageData(0, 0, SIDE, SIDE).data; let n = 0, a = 0, q = 0; for (let i = 0; i < d.length; i += 404) { const l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; n++; a += l; q += l * l; } a /= n;
  return Math.sqrt(Math.max(0, q / n - a * a)) < 9 || a < 18 ? '' : c.toDataURL('image/jpeg', .8);
}
async function take(f) {
  let p = ''; try { const { shrink } = await import('./shrink.js'), i = new Image(); i.src = await shrink(f, 1000); await i.decode(); p = cut(i, i.naturalWidth, i.naturalHeight, false); } catch { return show('file', 'sf_bad'); }
  if (!open) return; if (!p) return show('file', 'sf_dark'); face = p; show('ok');
}
async function start() {
  dark(); const my = turn; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return show('file', 'sf_no');
  try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 960 } }, audio: false }); if (my !== turn || !open) return s.getTracks().forEach(x => x.stop()); film = s; show('live'); } catch { if (my === turn) show('file', 'sf_no'); }
}
Object.assign(DO, {
  sfopen: start, sfmore: () => { face = ''; return $('#sfv') ? 0 : start(); }, sfback: () => end(),
  sfsnap: () => { const v = $('#sfv'); if (!v || !v.videoWidth) return; const p = cut(v, v.videoWidth, v.videoHeight, true); if (!p) { const e = $('.sfe'); e.textContent = t('sf_dark'); e.hidden = false; return; } dark(); face = p; show('ok'); },
  sfin: () => { if (!face) return; try { localStorage.setItem(KEY, face); } catch { /* no room: the visit goes on without the picture */ } last = face; face = ''; end(); },
  /* on the page "who we are": the picture goes */
  sfgone: () => { last = ''; try { localStorage.removeItem(KEY); } catch { /* there was none */ } $('.sfm')?.remove(); toast(t('sf_gone')); }
});
addEventListener('pagehide', dark);
/* somebody looked at another program: the camera is off, and the page says how to go on */
document.addEventListener('visibilitychange', () => { if (document.hidden && film) { dark(); show('ask'); } });
/* a picture in the middle of an enquiry; back: what comes after it, with a picture or without */
export async function retake(back) { then = back; face = ''; await look; open = true; show('ask'); scrollTo(0, 0); }
function end() { if (!open) return; open = false; dark(); const f = then; then = null; app.innerHTML = ''; f(); }
/* somebody went to another page: the camera goes off with this one */
addEventListener('hashchange', () => { if (open) { open = false; then = null; dark(); } });
/* the card with the own picture and the way to delete it */
export const myPic = () => { const s = mine(); return DEMO || !s ? '' : `<div class="card sfm"><img src="${s}" alt="${t('sf_alt')}"><div><h2>${t('sf_me')}</h2><p>${t('sf_1')}</p><button class="b pale" data-do="sfgone">${t('sf_del')}</button></div></div>`; };
