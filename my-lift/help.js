/* help.js: at the foot of every page: what this page is for, to read and to hear. The words come from help/<language>.js (made by source/help.mjs), one language at a time and only after the page stands.
   The voice is a recording (voice/<language>/<page>.mp3) that is fetched when somebody presses Listen: it speaks on every phone, also where the phone has no voice for the language or the page stands inside another app.
   Without a recording the phone's own voice reads. */
import { $, $$, esc, t, ic, img, say, speak, toast, lang, ROOT, DEMO } from './ui.js';
const H = { key: '', words: {}, on: null, tick: 0 };                                       // on = what is being read now: { key, lang, au, at }
const FILES = { mr: () => import('./help/mr.js'), hi: () => import('./help/hi.js'), en: () => import('./help/en.js') };
const synth = window.speechSynthesis, mine = () => !!H.on && H.on.key === H.key && H.on.lang === lang;
const text = () => H.words[lang] && Object.hasOwn(H.words[lang], H.key) ? H.words[lang][H.key] : null;
const face = () => mine() ? `<i class="eq" aria-hidden="true"><i></i><i></i><i></i></i>${t('hp_off')}` : ic('speak') + t('hp_on');
const box = q => `<div class="hlph">${img('t_help', '', 'width="54" height="54"')}<h2 id="hlpt">${t('hp_t')}</h2></div><p class="hl">${esc(q.t[0])}</p><button class="b hear" data-do="hear2">${face()}</button><ol>${q.t.slice(1).map(s => `<li class="hl">${esc(s)}</li>`).join('')}</ol>`;

function draw() { const el = $('#help'), q = text(); if (!el) return; el.hidden = !q; el.innerHTML = q ? box(q) : ''; mark(); }
/* the line that is being read stands out, and the button fills up */
function mark() {
  const on = mine(), au = on && H.on.au, n = au && H.on.at.length ? H.on.at.filter(s => s <= au.currentTime + .12).length - 1 : -1, b = $('#help .hear'); $$('#help .hl').forEach((e, i) => e.classList.toggle('lit', i === n)); if (!b) return;
  if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.innerHTML = face(); } b.style.setProperty('--p', au && au.duration ? Math.min(100, au.currentTime / au.duration * 100) + '%' : '0%');
}
/* can this phone speak the language itself? -1 = it does not say (its list of voices is still empty) */
const can = () => { const v = synth ? synth.getVoices() : [], want = { mr: /^(mr|hi)/i, hi: /^hi/i, en: /^en/i }[lang]; return !synth ? 0 : v.length ? +v.some(x => want.test(x.lang)) : -1; };
export function quiet() { const o = H.on; H.on = null; clearInterval(H.tick); if (o && o.au) o.au.pause(); else if (o && synth) synth.cancel(); if (o) mark(); }
/* the phone's own voice, for a text without a recording and for a phone that cannot get it */
function own(q) {
  if (!can()) { quiet(); return toast(t('hp_no')); }
  const o = H.on = { key: H.key, lang, au: null, at: [] }, u = speak(q.t.join(' ')), end = () => { if (H.on === o) quiet(); }; u.onend = u.onerror = end; mark();
  H.tick = setInterval(() => { if (H.on !== o) return clearInterval(H.tick); if (!synth.speaking && !synth.pending) end(); }, 1500);
}
export function play() {
  const q = text(); if (!q) return; if (synth) synth.cancel(); quiet(); if (!q.v) return own(q);
  const key = H.key, au = new Audio(`${ROOT}voice/${lang}/${key}.mp3?${q.v}`), o = H.on = { key, lang, au, at: q.at }, lost = () => { if (H.on === o) { H.on = null; own(q); } };
  au.onended = () => { if (H.on === o) quiet(); }; au.onerror = lost; au.ontimeupdate = () => { if (H.on === o) mark(); }; mark(); const p = au.play(); if (p) p.catch(e => { if (e.name !== 'AbortError') lost(); });
}
export const hear = () => mine() ? quiet() : play();
/* the speaker at the top reads the page itself. A phone without a voice for this language would stay silent: it gets the explanation, which is recorded */
export function aloud(el) {
  if (H.on) return quiet(); if (synth && synth.speaking || can() > 0 || !text()) return say(el); play();
}
/* called after a page was drawn, with the name of its text. The same page drawn again goes on speaking; another page or language makes it silent */
export function explain(key) {
  if (DEMO) return; H.key = key || ''; if (H.on && !mine()) quiet(); if (H.words[lang] || !key) return draw();
  const l = lang, go = () => FILES[l]().then(m => { H.words[l] = m.default; if (lang === l) draw(); }, () => {});
  if (Object.keys(H.words).length) return go(); if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 300);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) quiet(); }); addEventListener('pagehide', quiet);
