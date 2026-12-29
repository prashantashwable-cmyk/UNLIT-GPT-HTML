/* help.js: at the foot of every page: what this page is for, to read and to hear. The words come from help/<language>.js (made by source/help.mjs), one language at a time and only after the page stands.
   The voice is a recording (voice/<language>/<page>.mp3) that is fetched when somebody presses Listen: it speaks on every phone, also where the phone has no voice for the language or the page stands inside another app.
   It speaks faster than it was recorded (pace in ui.js), and it goes on while the person scrolls, opens another page or another app, or locks the phone: a small player stays in sight, and the lock screen gets the same buttons.
   Without a recording the phone's own voice reads. */
import { $, $$, esc, t, ic, img, say, speak, toast, lang, ROOT, DEMO, CO, pace, setPace } from './ui.js';
const H = { key: '', words: {}, on: null, tick: 0 };                                       // on = what is being read now: { key, lang, au, at, t: its lines, from: the page it belongs to, n: the line }
const FILES = { mr: () => import('./help/mr.js'), hi: () => import('./help/hi.js'), en: () => import('./help/en.js') };
const synth = window.speechSynthesis, mine = () => !!H.on && H.on.key === H.key && H.on.lang === lang, held = () => !!(H.on && H.on.au && H.on.au.paused);
const text = () => H.words[lang] && Object.hasOwn(H.words[lang], H.key) ? H.words[lang][H.key] : null;
const face = () => !mine() ? ic('speak') + t('hp_on') : held() ? ic('play') + t('hp_go') : `<i class="eq" aria-hidden="true"><i></i><i></i><i></i></i>${t(H.on.au ? 'hp_wait' : 'hp_off')}`;
const speed = () => `<button class="spd" data-ply="pace" aria-label="${t('hp_pace')}: ${pace()}×">${pace()}×</button>`;
/* the second line of every text says why the page is there: its kind stands out */
const why = s => { const m = /^(.+?[.।]) (.+)$/.exec(s) || [0, s, '']; return `<p class="hl why">${ic('aim')}<span><b>${esc(m[1])}</b> ${esc(m[2])}</span></p>`; };
const box = q => `<div class="hlph">${img('t_help', '', 'width="54" height="54"')}<h2 id="hlpt">${t('hp_t')}</h2></div><p class="hl">${esc(q.t[0])}</p>${why(q.t[1])}<div class="hrow"><button class="b hear" data-do="hear2">${face()}</button>${speed()}</div><ol>${q.t.slice(2).map(s => `<li class="hl">${esc(s)}</li>`).join('')}</ol>`;

function draw() { const el = $('#help'), q = text(); if (!el) return; el.hidden = !q; el.innerHTML = q ? box(q) : ''; mark(); }
/* the line that is being read stands out, and the button fills up */
function mark() {
  const o = H.on, on = mine(), au = o && o.au, n = au && o.at.length ? o.at.filter(s => s <= au.currentTime + .12).length - 1 : -1, b = $('#help .hear'), done = au && au.duration ? Math.min(100, au.currentTime / au.duration * 100) + '%' : '0%';
  $$('#help .hl').forEach((e, i) => e.classList.toggle('lit', on && i === n)); if (o && n !== o.n) { o.n = n; card(); }
  if (b) { const f = !on ? '' : !au ? 'own' : held() ? 'held' : 'on'; if ((b.dataset.f || '') !== f) { b.dataset.f = f; b.classList.toggle('on', on); b.innerHTML = face(); } b.style.setProperty('--p', on ? done : '0%'); }
  player(done);
}

/* ---------- the small player. It stands at the bottom, above the big buttons of the page, as long as something is read and the Listen button itself is out of sight ---------- */
let bar = null;
function player(done = '0%') {
  const o = H.on, b = $('#help .hear'), r = b && mine() && b.getBoundingClientRect(), near = r && r.width && r.top >= 0 && r.bottom <= innerHeight; if (!o || near || $('dialog[open] #help')) { if (bar) bar.hidden = true; return; }
  if (!bar) { bar = document.createElement('div'); bar.className = 'ply'; bar.id = 'ply'; bar.setAttribute('role', 'region'); bar.innerHTML = '<i class="pbar"></i><button class="ic pp" data-ply="hold"></button><button class="ptx" data-ply="to"><b></b><span></span></button><button class="spd" data-ply="pace"></button><button class="ic" data-ply="end"></button>'; document.body.append(bar); }
  bar.hidden = false; const put = (q, k, v) => { const e = $(q, bar); if (e[k] !== v) e[k] = v; }, l = (q, w) => { const e = $(q, bar); if (e.getAttribute('aria-label') !== w) e.setAttribute('aria-label', w); }, h = held(), own = !o.au; bar.setAttribute('aria-label', t('hp_t'));
  if (bar.dataset.f !== (own ? 'own' : h ? 'held' : 'on')) { bar.dataset.f = own ? 'own' : h ? 'held' : 'on'; $('.pp', bar).innerHTML = ic(own || !h ? 'pause' : 'play'); $('[data-ply=end]', bar).innerHTML = ic('cross'); }
  $('.pp', bar).hidden = own; l('.pp', t(h ? 'hp_go' : 'hp_wait')); l('[data-ply=end]', t('hp_off')); l('.spd', `${t('hp_pace')}: ${pace()}×`); put('.spd', 'textContent', pace() + '×'); put('.ptx b', 'textContent', t('hp_t')); put('.ptx span', 'textContent', o.t[Math.max(0, o.n)] || o.t[0]); bar.style.setProperty('--p', done);
  /* the yellow buttons of a page stand at the bottom while there is more to scroll: the player stands on top of them */
  const d = $$('.dock').find(e => !e.hidden && e.offsetHeight), q = d && d.getBoundingClientRect(); bar.style.setProperty('--up', (q && q.bottom > innerHeight - 3 && q.top < innerHeight ? Math.round(innerHeight - q.top) : 0) + 'px');
}
let due = 0; const again = () => { if (!H.on || due) return; due = requestAnimationFrame(() => { due = 0; mark(); }); }; addEventListener('scroll', again, { passive: true }); addEventListener('resize', again);
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-ply]'); if (!b) return; const o = H.on, k = b.dataset.ply;
  if (k === 'pace') { const all = [1.5, 2, 1]; setPace(all[(all.indexOf(pace()) + 1) % 3]); if (o && o.au) o.au.defaultPlaybackRate = o.au.playbackRate = pace(); $$('.spd').forEach(x => { x.textContent = pace() + '×'; x.setAttribute('aria-label', `${t('hp_pace')}: ${pace()}×`); }); place(); return; }
  if (!o) return; if (k === 'end') return quiet(); if (k === 'hold') return hold(); if (k === 'to') { if (location.hash !== o.from && !mine()) location.hash = o.from || '#/'; else $('#help')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
});

/* ---------- the lock screen, the headphones and the car: the same buttons there ---------- */
const MS = navigator.mediaSession, act = (k, f) => { try { MS.setActionHandler(k, f); } catch { /* this phone does not have the button */ } };
const jump = d => { const o = H.on; if (!o || !o.au) return; const n = Math.max(0, Math.min(o.at.length - 1, Math.max(0, o.n) + d)); o.au.currentTime = o.at[n] || 0; mark(); };
function card() {
  if (!MS || !window.MediaMetadata) return; const o = H.on; if (!o || !o.au) { MS.metadata = null; try { MS.playbackState = 'none'; } catch { /* old phone */ } for (const k of ['play', 'pause', 'stop', 'previoustrack', 'nexttrack', 'seekto']) act(k, null); return; }
  MS.metadata = new MediaMetadata({ title: o.t[Math.max(0, o.n)] || o.t[0], artist: CO, album: 'My Lift', artwork: [192, 512].map(n => ({ src: `${ROOT}img/icon${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) });
  act('play', () => { if (held()) hold(); }); act('pause', () => { if (H.on && !held()) hold(); }); act('stop', quiet); act('previoustrack', () => jump(-1)); act('nexttrack', () => jump(1)); act('seekto', e => { if (H.on && H.on.au && Number.isFinite(e.seekTime)) { H.on.au.currentTime = e.seekTime; mark(); } }); place();
}
function place() { const o = H.on; if (!MS || !o || !o.au) return; try { MS.playbackState = o.au.paused ? 'paused' : 'playing'; if (MS.setPositionState && Number.isFinite(o.au.duration) && o.au.duration) MS.setPositionState({ duration: o.au.duration, playbackRate: pace(), position: Math.min(o.au.duration, o.au.currentTime) }); } catch { /* only the bar on the lock screen */ } }

/* can this phone speak the language itself? -1 = it does not say (its list of voices is still empty) */
const can = () => { const v = synth ? synth.getVoices() : [], want = { mr: /^(mr|hi)/i, hi: /^hi/i, en: /^en/i }[lang]; return !synth ? 0 : v.length ? +v.some(x => want.test(x.lang)) : -1; };
export function quiet() { const o = H.on; H.on = null; clearInterval(H.tick); if (o && o.au) o.au.pause(); else if (o && synth) synth.cancel(); if (o) { mark(); card(); } }
/* something is being read, or waits in the middle: the page must not be loaded anew under it */
export const talks = () => !!H.on;
/* pause and go on. The phone's own voice cannot do that everywhere: it stops */
function hold() { const o = H.on; if (!o) return; if (!o.au) return quiet(); if (o.au.paused) { alone(); const p = o.au.play(); if (p) p.catch(() => { mark(); place(); }); } else o.au.pause(); mark(); place(); }
/* one voice at a time: the film goes on without sound and the phone's own voice stops; when one of those starts, the recording waits */
function alone() { if (synth) synth.cancel(); dispatchEvent(new Event('mlhear')); }
addEventListener('mlvoice', () => { if (H.on && H.on.au && !H.on.au.paused) hold(); });
/* the phone's own voice, for a text without a recording and for a phone that cannot get it */
function own(q) {
  if (!can()) { quiet(); return toast(t('hp_no')); }
  const o = H.on = { key: H.key, lang, au: null, at: [], t: q.t, from: location.hash, n: -1 }, u = speak(q.t.join(' '), pace()), end = () => { if (H.on === o) quiet(); }; u.onend = u.onerror = end; mark(); card();
  H.tick = setInterval(() => { if (H.on !== o) return clearInterval(H.tick); if (!synth.speaking && !synth.pending) end(); }, 1500);
}
export function play() {
  const q = text(); if (!q) return; alone(); quiet(); if (!q.v) return own(q);
  const key = H.key, au = new Audio(`${ROOT}voice/${lang}/${key}.mp3?${q.v}`), o = H.on = { key, lang, au, at: q.at, t: q.t, from: location.hash, n: -1 }, lost = () => { if (H.on === o) own(q); }, now = f => () => { if (H.on === o) { mark(); if (f) place(); } };
  au.preservesPitch = au.webkitPreservesPitch = true; au.defaultPlaybackRate = au.playbackRate = pace(); au.onended = () => { if (H.on === o) quiet(); }; au.onerror = lost; au.ontimeupdate = now(); au.onpause = au.onplay = au.ondurationchange = au.onseeked = now(1);          // a phone call pauses it, and so do headphones that are pulled out
  mark(); const p = au.play(); if (p) p.catch(e => { if (e.name !== 'AbortError') lost(); });
}
export const hear = () => mine() ? hold() : play();
/* the speaker at the top reads the page itself. A phone without a voice for this language would stay silent: it gets the explanation, which is recorded */
export function aloud(el) {
  if (H.on) return quiet(); if (synth && synth.speaking || can() > 0 || !text()) return say(el); play();
}
/* called after a page was drawn, with the name of its text. What is being read goes on, also over other pages; only another language ends it */
export function explain(key) {
  if (DEMO) return; H.key = key || ''; if (H.on && H.on.lang !== lang) quiet(); if (H.words[lang] || !key) return draw();
  const l = lang, go = () => FILES[l]().then(m => { H.words[l] = m.default; if (lang === l) draw(); }, () => {});
  if (Object.keys(H.words).length) return go(); if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 300);
}
addEventListener('pagehide', e => { if (!e.persisted) quiet(); });
