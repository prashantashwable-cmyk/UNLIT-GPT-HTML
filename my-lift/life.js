/* life.js: the sounds of the house, all made here, no sound files. Nothing sounds before the first tap, and one button silences all of it.
   A lift: the button, the doors, the motor (as long as the ride), a soft note per floor, one chime up and two chimes down.
   A room: the scooter's horn, the puja bell, the pressure cooker, a ball, the alarm clock, typing, cups, a tabla. */
import { mem, DEMO, speak, lang } from './ui.js';
let ac = null, out = null, air = null, moving = null;
export const loud = () => !mem.hush && !DEMO;
function on() {
  if (!loud()) return null;
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    if (!ac) {
      ac = new C(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .85; out.connect(c).connect(ac.destination);
      air = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = air.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {}); return ac;
  } catch { return null; }                                                     // a phone without sound
}
/* one note: f to g in len seconds. held: as loud to the end, like a horn; else it dies away like a bell */
function tone(f, at, len, vol, type = 'sine', g = f, held) {
  const o = ac.createOscillator(), v = ac.createGain(), n = ac.currentTime + .012 + at; o.type = type; o.frequency.setValueAtTime(f, n); if (g !== f) o.frequency.exponentialRampToValueAtTime(g, n + len);
  v.gain.setValueAtTime(0, n); v.gain.linearRampToValueAtTime(vol, n + (held ? .03 : .006)); if (held) { v.gain.setValueAtTime(vol, n + len - .05); v.gain.linearRampToValueAtTime(0, n + len); } else v.gain.exponentialRampToValueAtTime(.0006, n + len);
  o.connect(v).connect(out); o.start(n); o.stop(n + len + .04);
}
/* air: a rush through a narrow gap that moves from f to g */
function hiss(at, len, vol, f, g = f, q = 1, type = 'bandpass') {
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(), n = ac.currentTime + .012 + at; s.buffer = air; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, n); if (g !== f) b.frequency.exponentialRampToValueAtTime(g, n + len);
  const up = Math.min(.05, len * .3); v.gain.setValueAtTime(0, n); v.gain.linearRampToValueAtTime(vol, n + up); v.gain.setValueAtTime(vol, n + len * .7); v.gain.linearRampToValueAtTime(0, n + len); s.connect(b).connect(v).connect(out); s.start(n, Math.random() * .5); s.stop(n + len + .03);
}
const bell = (f, at = 0, vol = .2) => { tone(f, at, 1.5, vol); tone(f * 2, at, .9, vol * .28); tone(f * 2.76, at, .45, vol * .22); };
const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];
const play = f => (...a) => { if (!on()) return false; try { f(...a); } catch { /* the sound is only an extra */ } return true; };

export const press = play(() => { hiss(0, .03, .36, 3000, 3000, 1, 'highpass'); tone(1240, .004, .13, .2, 'triangle'); });
export const doors = play(open => { hiss(0, .4, .24, open ? 520 : 1300, open ? 1300 : 520, 1.4); tone(230, open ? 0 : .37, .12, .26, 'triangle', 90); });
export const pass = play(k => tone(SCALE[k] * 2, 0, .24, .11, 'triangle'));
export const chime = play(up => { bell(up ? 1046.5 : 1046.5); if (!up) bell(784, .32); });
export const note = play(k => { tone(SCALE[k] * 2, 0, .5, .2, 'triangle'); tone(SCALE[k] * 4, 0, .3, .06); });
/* the motor: it winds up, runs and slows down within the T seconds of the ride; hush() stops it at once */
export const motor = play((T, far) => {
  hush(); const n = ac.currentTime + .01, v = ac.createGain(), low = ac.createBiquadFilter(), run = far > 1 ? 1.75 : 1.45, all = []; low.type = 'lowpass'; low.frequency.value = 1000; low.connect(v).connect(out);
  v.gain.setValueAtTime(0, n); v.gain.linearRampToValueAtTime(.075, n + Math.min(.35, T * .3)); v.gain.setValueAtTime(.075, n + T * .72); v.gain.linearRampToValueAtTime(0, n + T);
  for (const [f, type] of [[62, 'sawtooth'], [93.5, 'triangle'], [187, 'sine']]) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f * .7, n); o.frequency.linearRampToValueAtTime(f * run, n + T * .4); o.frequency.setValueAtTime(f * run, n + T * .62); o.frequency.linearRampToValueAtTime(f * .7, n + T); o.connect(low); o.start(n); o.stop(n + T + .05); all.push(o); }
  moving = { v, all };
});
export function hush() { if (!moving || !ac) return; const { v, all } = moving, n = ac.currentTime; moving = null; try { v.gain.cancelScheduledValues(n); v.gain.setTargetAtTime(0, n, .03); all.forEach(o => o.stop(n + .2)); } catch { /* it had stopped already */ } }
const tick = (at, f, vol = .2) => { hiss(at, .03, vol, f, f, 3); tone(f * .8, at, .035, vol * .4); };
/* the doors of a lift, each with its own sound. way = the first letter of a door (doorway.js), open or shut, T = seconds it moves */
const clank = (at, vol = .3) => { tone(410, at, .16, vol * .5, 'square', 300); tone(1180, at, .22, vol * .35, 'triangle', 980); hiss(at, .05, vol, 2400, 1500, 2); }, thud = (at, vol = .5) => { tone(125, at, .16, vol, 'sine', 58); hiss(at, .05, vol * .4, 420, 200, 1, 'lowpass'); };
const slide = (at, T, vol, open) => { hiss(at, T, vol, open ? 480 : 1100, open ? 1100 : 480, 1.3); tone(open ? 96 : 128, at, T, vol * .42, 'triangle', open ? 128 : 96, 1); };
const WAYS = {
  c: (o, T) => { slide(0, T, .2, o); thud(T - .04, o ? .28 : .42); }, t: (o, T) => { slide(0, T, .22, o); thud(T * .52, .16); thud(T - .04, .4); }, h: (o, T) => { slide(0, T, .22, o); thud(T * .36, .13); thud(T * .68, .16); thud(T - .04, .4); }, q: (o, T) => { slide(0, T, .22, o); thud(T * .52, .14); thud(T - .04, .34); },
  w: (o, T) => { if (o) { slide(0, T * .34, .13, true); tick(T * .3, 1900, .4); tone(150, T * .34, T * .5, .05, 'sawtooth', 205, 1); hiss(T * .4, T * .5, .07, 300, 520); } else { hiss(0, T * .6, .07, 520, 300); thud(T * .66, .6); tick(T * .68, 1700, .4); slide(T * .7, T * .3, .12, false); } },
  m: (o, T) => { for (let i = 0; i < 9; i++) tick(T * i / 9, 1300 + i % 3 * 240, .13); hiss(0, T, .12, 700, 900, .9); if (o) thud(T - .04, .3); else { thud(T - .04, .45); tick(T, 2000, .35); } },
  k: (o, T) => { for (let i = 0; i < 22; i++) { const at = T * (i / 22) ** (o ? 1.1 : .92); tone(1500 + i * 83 % 900, at, .05, .07, 'square'); hiss(at, .03, .16, 2600 + i * 131 % 1200, 2200, 3); } clank(T, .45); }
};
export const door = play((way, open, T = 1.7) => WAYS[way](open, T));
const ROOM = [
  () => { for (const at of [0, .24]) { tone(415, at, .17, .07, 'square', 415, 1); tone(523, at, .17, .055, 'square', 523, 1); } },                                       // the scooter in the parking
  () => { for (let i = 0; i < 7; i++) { tone(2217, i * .12, .42, .12); tone(3520, i * .12 + .01, .25, .05); tone(5230, i * .12, .1, .02); } },                          // the puja bell
  () => { hiss(0, .3, .10, 1200, 2300, 2); hiss(.22, 1, .26, 2350, 2700, 9); tone(1720, .24, .95, .075, 'sine', 2050, 1); tone(3440, .24, .95, .02, 'sine', 4100, 1); },     // the pressure cooker's whistle
  () => { let at = 0, v = .5; for (const gap of [.4, .36, .3, .24, .18, .12, 0]) { tone(520, at, .13, v * .8, 'triangle', 190); hiss(at, .02, v * .5, 1500); at += gap; v *= .8; } },    // the ball
  () => { for (const [at, f] of [[0, 2300], [.28, 1700], [.56, 2300]]) tick(at, f, .42); for (let i = 0; i < 16; i++) tone(i % 2 ? 2093 : 1760, .84 + i * .045, .07, .17, 'triangle'); }, // the alarm clock
  () => { for (const at of [0, .09, .2, .27, .4, .47, .58, .71, .78, .9]) tick(at, 2600 + at * 900 % 700, .36); bell(1568, 1.06, .13); },                                 // typing, sent
  () => { for (const [at, f] of [[0, 2637], [.2, 3136], [.62, 2793]]) { tone(f, at, .6, .10); tone(f * 1.505, at, .4, .05); tone(f * 2.31, at, .2, .025); } },            // cups
  () => { for (const [at, k] of [[0, 3], [.22, 2], [.44, 2], [.66, 3], [.88, 1], [.99, 1], [1.1, 3], [1.32, 3]]) { if (k & 2) { tone(196, at, .32, .42, 'triangle', 140); tone(392, at, .12, .1); } if (k & 1) { tone(587, at, .2, .22, 'triangle'); hiss(at, .025, .24, 2100); } } } // the tabla
];
export const room = play(r => ROOM[r]());
/* the lift says the floor, but only when this phone has a voice for the language */
export function tell(words) {
  const s = window.speechSynthesis; if (!loud() || !s) return false; const want = { mr: /^(mr|hi)/i, hi: /^hi/i, en: /^en/i }[lang];
  if (!s.getVoices().some(v => want.test(v.lang))) return false; speak(words); return true;
}
if (window.speechSynthesis) speechSynthesis.getVoices();                       // a phone fetches its list of voices only when it is asked
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
