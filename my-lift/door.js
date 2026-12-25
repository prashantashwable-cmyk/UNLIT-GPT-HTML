/* door.js: an invitation in a lift. The person who gets the link sees a closed lift door, presses the button, the lift comes and the door opens on the message.
   The words stand in the link itself, after the #. A browser never sends that part away, so nobody but the two of them can read it. */
import { $, t, img, bar, ic, esc, mem, speak } from './ui.js';
import './words-cards.js';
import { PAGES, DO, strip, waB, busy, fail, draw } from './state.js';
import { ready } from './canvas.js';
import { link, send } from './share.js';
import { OCC, DOOR, VW, VH, doorPics, doorScene, ding, sign, record, canFilm, run, tune, sound } from './stage.js';

export const OCCS = Object.keys(OCC), MAX1 = 40, MAX2 = 80;
/* letters → one byte each: a line of Marathi stays short in a link. Links and phone numbers are taken out: this page is for invitations, not for advertising */
const TWO = { '\u200d': 1, '\u200c': 2, '₹': 3 };
export const tidy = (s, max) => String(s || '').normalize('NFC').replace(/[^\u0020-\u007e\u0900-\u097f\u200c\u200d₹]/g, ' ').replace(/(?:https?:\/\/|www\.)\S*/gi, '').replace(/\S+\.(?:com|in|net|org|app|io|co|xyz|link|site|online)\b\S*/gi, '').replace(/(?:[\d\u0966-\u096f][\s-]?){8,}/g, '').replace(/\s+/g, ' ').trimStart().slice(0, max);
export function pack64(s) { const b = [...s].map(c => { const n = c.charCodeAt(0); return TWO[c] || (n >= 0x900 && n < 0x980 ? n - 0x900 + 128 : n < 127 ? n : 32); }); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
export function open64(s) { try { return [...atob(s.replace(/-/g, '+').replace(/_/g, '/'))].map(c => { const n = c.charCodeAt(0); return n >= 128 ? String.fromCharCode(n - 128 + 0x900) : n === 1 ? '\u200d' : n === 2 ? '\u200c' : n === 3 ? '₹' : c; }).join(''); } catch { return ''; } }
export const writeDoor = o => [OCCS.indexOf(o.k), pack64(tidy(o.l1, MAX1).trim()), pack64(tidy(o.l2, MAX2).trim())].join('.');
export function readDoor(d) { const m = /^(\d)\.([A-Za-z0-9_-]{0,80})\.([A-Za-z0-9_-]{0,160})$/.exec(String(d || '')); if (!m || !OCCS[+m[1]]) return null; return { k: OCCS[+m[1]], l1: tidy(open64(m[2]), MAX1).trim(), l2: tidy(open64(m[3]), MAX2).trim() }; }
/* what stands on the board in the cabin */
const words = o => o.k === 'name' ? { k: o.k, h: o.l1 || t('dh_name'), l1: o.l1 ? t('dh_name') : '', l2: o.l2 } : { k: o.k, h: t('dh_' + o.k), l1: o.l1, l2: o.l2 || t('ds_' + o.k) };
const aloud = o => o.k === 'name' && o.l1 ? t('do_say', { n: o.l1 }).replace(/&amp;/g, '&') : [t('dh_' + o.k), o.l1, o.l2 || t('ds_' + o.k)].filter(Boolean).join('. ');

/* ---------- somebody sent a door ---------- */
const P = { o: null, at: -1, stop: null, said: false };
const show = (cv, o, more) => { const w = words(o); P.stop && P.stop(); P.stop = run(cv, (g, T) => { const p = P.at < 0 ? -1 : (performance.now() - P.at) / 1000; doorScene(g, p, w, T); if (p >= 0) more && more(p); }); };
PAGES.d = {
  html(d) { const o = P.o = readDoor(d); P.at = -1; P.said = false; if (!o) { queueMicrotask(() => location.replace('#/door')); return ''; } return `${strip()}<div class="doorp"><canvas id="dv" width="${VW}" height="${VH}" role="img" aria-label="${t('do_q')}" data-do="press"></canvas><p class="sr" aria-live="polite" id="live"></p><div class="dcall" id="dcall"><p>${t('do_q')}</p><button class="b gold" data-do="press">${ic('up')}${t('do_press')}</button></div><div class="dend" id="dend" hidden><button class="b gold" data-do="go" data-v="door/${o.k}">${t('mine_b')}</button><div class="duo"><button class="b line" data-do="press">${t('do_again')}</button><button class="b line" data-do="go" data-v="">${t('see_price')}</button></div><p>${t('do_note')}</p></div></div>`; },
  async after() { const o = P.o, cv = $('#dv'); if (!o || !cv) return; await ready(doorPics(o.k)); show(cv, o, p => { if (p > DOOR.ding && P.said === 1) { P.said = 2; ding(); } if (p > DOOR.talk && P.said === 2) { P.said = 3; if (o.k === 'name') speak(aloud(o)); const e = $('#dend'); if (e) e.hidden = false; $('#live').textContent = aloud(o); } }); }, leave() { P.stop && P.stop(); window.speechSynthesis && speechSynthesis.cancel(); }
};

/* ---------- making one ---------- */
const N = { o: { k: 'house', l1: '', l2: '' }, stop: null, off: false };
PAGES.door = {
  html(k) {
    if (OCCS.includes(k)) N.o.k = k; if (mem.door && !N.o.l1 && !N.o.l2) Object.assign(N.o, { l1: mem.door.l1 || '', l2: mem.door.l2 || '' }); const o = N.o;
    return `${strip()}<div class="mk">${bar(1)}<div class="pad" style="padding-bottom:6px"><h1 class="h1">${t('do_t')}</h1><div class="cardpic door"><canvas id="dv" width="${VW}" height="${VH}" role="img" data-do="trydoor"></canvas><button class="playb" data-do="trydoor" aria-label="${t('do_try')}">${ic('up')}</button></div></div></div><div class="pad"><p class="q">${t('do_wh')}</p><div class="occ">${OCCS.map(x => `<button data-do="occ" data-v="${x}" aria-pressed="${x === o.k}">${img(OCC[x].th)}${t('dk_' + x)}</button>`).join('')}</div><label class="f">${t('do_l1')}<input id="l1" data-door="l1" maxlength="${MAX1}" value="${esc(o.l1)}" autocomplete="off"></label><label class="f">${t('do_l2')}<input id="l2" data-door="l2" maxlength="${MAX2}" value="${esc(o.l2)}" autocomplete="off"></label>${o.k === 'name' ? `<button class="b pale" data-do="hear" style="margin-top:12px">${ic('speak')}${t('do_hear')}</button>` : ''}<button class="b line" data-do="doorfilm" style="margin-top:12px">${t('do_vid')}</button><p class="mut sm" style="margin-top:10px">${t('do_note')}</p></div><div class="dock">${waB('senddoor', t('do_link'))}</div>`;
  },
  async after() { const cv = $('#dv'); if (!cv) return; await ready([...doorPics(N.o.k), 'icon']); if (P.at < 0 || !P.live) { P.live = true; P.at = performance.now() - 5200; } show(cv, N.o, p => { if (p > DOOR.ding && P.said === 1) { P.said = 2; ding(); } }); }, leave() { P.live = false; P.at = -1; P.stop && P.stop(); N.off = true; }
};
const start = () => { sound(); P.at = performance.now(); P.said = 1; };
document.addEventListener('input', e => { const k = e.target.dataset.door; if (!k) return; N.o[k] = tidy(e.target.value, k === 'l1' ? MAX1 : MAX2); if (P.at > 0 && (performance.now() - P.at) / 1000 < 5) P.at = performance.now() - 5200; });
Object.assign(DO, {
  press: () => { if (P.at >= 0 && (performance.now() - P.at) / 1000 < DOOR.talk) return; $('#dcall')?.remove(); const e = $('#dend'); if (e) e.hidden = true; start(); }, trydoor: start,
  occ: v => { N.o.k = v; history.replaceState(null, '', '#/door/' + v); const x = $('.occ')?.scrollLeft || 0; draw(true); const o = $('.occ'); if (o) o.scrollLeft = x; }, hear: () => speak(aloud(N.o)),
  senddoor: (v, b) => busy(b, () => { mem.door = { l1: N.o.l1, l2: N.o.l2 }; return send('door', t('tx_door'), link('door', writeDoor(N.o))); }),
  doorfilm: (v, b) => busy(b, async () => {
    const say = $('#dv').closest('.pad'); if (!canFilm()) { const { toast } = await import('./ui.js'); return toast(t('fi_no')); } const w = words(N.o), url = link('door', writeDoor(N.o)), short = link('door', writeDoor({ k: N.o.k, l1: '', l2: '' })), was = b.innerHTML; N.off = false; await ready(doorPics(N.o.k));
    try { const f = await record((g, T) => { doorScene(g, T - .9, w, T); sign(g, url.length < 200 ? url : short, (T - 7.2) / .6, t('mine_b')); }, 10.5, { audio: d => { tune(d, 10); ding(d, .9 + DOOR.ding); }, progress: n => { b.textContent = t('fi_wait', { n }); }, stop: () => N.off }); if (!f) return; b.innerHTML = was; offer(b, f, url); } catch (e) { fail(e); } finally { if (!b.dataset.ready) b.innerHTML = was; } return say;
  })
});
/* a phone lets a page open the share sheet only right after a tap, so the finished video waits for one more */
export function offer(b, file, url, kind = 'door', text = t('tx_door')) { const n = document.createElement('button'); n.className = 'b wa'; n.style.cssText = 'margin-top:12px;grid-column:1/-1'; n.innerHTML = ic('wa') + t('fi_send'); n.onclick = () => send(kind, text, url, file); b.after(n); n.scrollIntoView({ block: 'center', behavior: 'smooth' }); n.focus({ preventScroll: true }); }
export { words as doorWords };
