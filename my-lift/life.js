/* life.js: when something sounds. What it sounds like stands in tones.js, which is fetched after the first page is there. Nothing sounds before the first tap, and one button silences all of it.
   A lift: the button, the doors, the motor (as long as the ride), a soft note per floor, one chime up and two chimes down, and a recorded voice that says the floor. */
import { mem, DEMO, speak, lang, ROOT } from './ui.js';
let ac = null, K = null, coming = null, moving = null; const said = {};
export const loud = () => !mem.hush && !DEMO;
const fetchKit = () => coming || (coming = import('./tones.js').then(m => m.kit).catch(() => { coming = null; return null; }));
if (!DEMO) { const go = () => { if (loud()) fetchKit(); }; if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1500); }
/* the context is made inside the tap itself, or the phone would stay silent. What was asked for while the kit is on its way is played if it comes at once */
function on(f) {
  if (!loud()) return false;
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; if (!ac) ac = new C(); if (ac.state !== 'running') ac.resume().catch(() => {});
    if (K) { f(K); return true; }
    const t0 = performance.now(); fetchKit().then(kit => { if (!kit || !loud()) return; if (!K) { K = kit(ac, ac.destination); floors(); } if (performance.now() - t0 < 350) f(K); }).catch(() => {});
  } catch { /* a phone without sound: it is only an extra */ } return true;
}
const play = name => (...a) => on(k => k[name](...a));
export const press = play('press'), doors = play('doors'), pass = play('pass'), note = play('note'), chime = play('chime'), door = play('door'), room = play('room');
export const motor = (T, far) => { hush(); return on(k => { moving = k.motor(T, far); }); };
export function hush() { if (moving) moving(); moving = null; }
/* the floors, said by the same voice as the explanations: one small file for each language, a floor in every SLOT seconds (source/master.mjs) */
export const SLOT = 2;
function floors() {
  const l = lang; if (!K || l in said) return; said[l] = null;
  fetch(`${ROOT}voice/floors/${l}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); })).then(b => { said[l] = b; }).catch(() => { delete said[l]; });
}
/* the lift says the floor: with the recording, else with the phone's own voice if it has one for the language */
export function tell(k, words) {
  if (!loud()) return false; if (K) { if (said[lang]) { K.voice(said[lang], k * SLOT, SLOT - .05); return true; } floors(); }
  const s = window.speechSynthesis; if (!s) return false; const want = { mr: /^(mr|hi)/i, hi: /^hi/i, en: /^en/i }[lang];
  if (!s.getVoices().some(v => want.test(v.lang))) return false; speak(words); return true;
}
if (window.speechSynthesis) speechSynthesis.getVoices();                       // a phone fetches its list of voices only when it is asked
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
