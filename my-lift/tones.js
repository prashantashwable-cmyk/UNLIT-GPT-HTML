/* tones.js: every sound of the app, made here, no sound files. kit(ac, to) gives the sounds for one audio context; the house, the doors and the films share them,
   and tests/mylift-sound.test.js plays them into a file to measure them.
   Three things make them sound like real things: a struck body has many tones that die one after another (strike), everything stands in the same small hall (hall),
   and nothing important lies below 300 Hz alone, because the speaker of a phone cannot play that.
   One tone of the lift is the sign of the company: the same bars ring when the lift comes, when a door opens and at the end of a film. */
const rnd = (s = 7) => () => (s = s * 16807 % 2147483647) / 2147483647 * 2 - 1;
const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];
/* what rings: [how many times the lowest tone, how loud, how many seconds] */
const BODY = {
  bar: [[1, 1, 2.1], [1.0016, .5, 2.4], [2, .30, 1.1], [2.756, .16, .55], [4.07, .10, .32], [5.404, .07, .14]],                    // a bar of metal with a soft mallet: the chime of a good lift
  wood: [[1, 1, .55], [3.93, .22, .16], [9.2, .06, .05]],                                                                         // marimba
  glass: [[1, 1, .5], [1.0025, .5, .6], [2.32, .42, .26], [4.25, .2, .13], [6.63, .1, .06]],                                      // a cup
  brass: [[1, 1, .62], [1.004, .6, .7], [2.01, .55, .5], [3.02, .32, .34], [4.17, .2, .22], [5.43, .14, .16]],                    // a small hand bell
  steel: [[1, 1, .16], [1.51, .7, .13], [2.33, .5, .10], [3.11, .4, .07], [4.63, .25, .05]],                                      // a gate, a latch
  skin: [[1, 1, .42], [2.01, .55, .30], [3.02, .32, .20], [4.01, .16, .12], [5.05, .08, .07]]                                     // the tuned head of a tabla
};
export function kit(ac, to) {
  const rate = ac.sampleRate, mix = ac.createGain(), air = ac.createGain(), sum = ac.createGain(), lid = ac.createDynamicsCompressor(), soft = ac.createBiquadFilter(), low = ac.createBiquadFilter(), room = ac.createConvolver(), t0 = at => ac.currentTime + .012 + at;
  low.type = 'highpass'; low.frequency.value = 45; soft.type = 'highshelf'; soft.frequency.value = 7000; soft.gain.value = -2.5; lid.threshold.value = -14; lid.knee.value = 10; lid.ratio.value = 5; lid.attack.value = .004; lid.release.value = .16; sum.gain.value = .9;
  /* noise, always the same; brown = with less hiss, as air in a room */
  const buf = (ch, s, f) => { const b = ac.createBuffer(ch, Math.ceil(rate * s), rate); for (let c = 0; c < ch; c++) f(b.getChannelData(c), c); return b; };
  const white = buf(2, 1.5, (d, c) => { const m = rnd(11), r = rnd(13 + c); for (let i = 0; i < d.length; i++) d[i] = m() * .9 + r() * .42; }), brown = buf(2, 1.5, (d, c) => { const m = rnd(31), r = rnd(37 + c); let y = 0; for (let i = 0; i < d.length; i++) { y = y * .93 + (m() * .9 + r() * .42) * .16; d[i] = y * 1.9; } });
  /* the hall: a few early echoes from the walls of a lobby, then a short warm tail, other on the left than on the right */
  room.buffer = buf(2, .95, (d, c) => { const r = rnd(71 + c); let y = 0; for (let i = 0; i < d.length; i++) { const s = i / rate, k = .32 + .6 * Math.exp(-s * 7); y += (r() - y) * k; d[i] = s < .012 ? 0 : y * Math.exp(-s * 6.2) * .5; } for (const [s, v] of [[.013, .5], [.021, .38], [.031, .3], [.043, .22]]) d[Math.round(rate * (s + c * .0035))] += v; });
  mix.connect(sum); air.connect(room).connect(sum); sum.connect(low).connect(soft).connect(lid).connect(to);
  /* where a sound stands: side -1 to 1, hall 0 to 1 */
  const spot = (side = 0, hall = .25) => { const g = ac.createGain(), w = ac.createGain(); w.gain.value = hall; let o = g; if (side && ac.createStereoPanner) { o = ac.createStereoPanner(); o.pan.value = side; g.connect(o); } o.connect(mix); o.connect(w).connect(air); return g; };
  const dry = spot(0, .1), near = spot(0, .22), far = spot(0, .45), HALL = { dry, near, far, l: spot(-.35, .28), r: spot(.35, .28) };
  const bell = (v, n, len, vol, up = .003) => { v.gain.setValueAtTime(0, n); v.gain.linearRampToValueAtTime(vol, n + up); v.gain.setTargetAtTime(0, n + up, len / 5.5); };
  /* as loud to the end, with a soft beginning and end */
  const held = (v, n, len, vol, up = .05, down = .08) => { const a = Math.min(up, len * .4), z = Math.min(down, len * .4); v.gain.setValueAtTime(0, n); v.gain.linearRampToValueAtTime(vol, n + a); v.gain.setValueAtTime(vol, n + len - z); v.gain.linearRampToValueAtTime(0, n + len); };
  const osc = (type, f, n, len, out, g = f) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, n); if (g !== f) o.frequency.exponentialRampToValueAtTime(g, n + len); o.connect(out); o.start(n); o.stop(n + len + .1); return o; };
  function strike(body, f, at, vol, { out = near, long = 1, mallet = .25, drop = 0 } = {}) {
    const n = t0(at); for (const [r, a, s] of BODY[body]) { if (f * r > 15000) continue; const v = ac.createGain(), len = s * long; bell(v, n, len * 1.25, vol * a * .5, .0025); v.connect(out); const o = osc('sine', f * r * (drop ? 1 + drop : 1), n, len * 1.4, v); if (drop) o.frequency.setTargetAtTime(f * r, n, .03); }
    if (mallet) rush(at, .016, vol * mallet, Math.min(6000, f * 2.4), 0, .8, { out, up: .001 });
  }
  function glide(f, g, at, len, vol, { type = 'sine', out = near, up, down } = {}) { const n = t0(at), v = ac.createGain(); held(v, n, len, vol, up, down); v.connect(out); osc(type, f, n, len, v, g); }
  /* air or friction: a band of noise that moves from f to g */
  function rush(at, len, vol, f, g, q = 1, { out = near, type = 'bandpass', up = .04, down = .09, of = white } = {}) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(), n = t0(at); s.buffer = of; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, n); if (g) b.frequency.exponentialRampToValueAtTime(g, n + len);
    held(v, n, len, vol, up, down); s.connect(b).connect(v).connect(out); s.start(n, (f * .013 + at * .37) % 1.2); s.stop(n + len + .05); return s;
  }
  /* something heavy and soft comes to rest: a low tone with its octaves, so that a phone can play it too */
  const thud = (at, vol = .5, f = 92, out = near) => { const n = t0(at); for (const [r, a, s] of [[1, .62, .2], [2, .8, .15], [4.1, .5, .08], [6.6, .24, .045]]) { const v = ac.createGain(); bell(v, n, s * 1.5, vol * a * .8, .004); v.connect(out); osc('sine', f * r * 1.5, n, s * 2, v).frequency.setTargetAtTime(f * r, n, .022); } rush(at, .06, vol * .34, 900, 320, .7, { out, type: 'lowpass', up: .002, down: .05, of: brown }); };
  const tick = (at, f, vol = .2, out = near) => { rush(at, .012, vol * .9, f, 0, 2.2, { out, up: .0008, down: .009 }); strike('steel', f * .52, at, vol * .55, { out, long: .32, mallet: 0 }); };
  const clank = (at, vol = .3) => { strike('steel', 620, at, vol * .8, { out: far, long: 2.4, mallet: .5 }); strike('steel', 1130, at + .018, vol * .4, { out: far, long: 1.8, mallet: 0 }); thud(at, vol * .5, 130); };
  /* a panel on rollers: the small motor of the door, and the rollers on their rail */
  const slide = (at, T, vol, open) => { vol *= .68;
    rush(at, T, vol * .62, open ? 620 : 980, open ? 980 : 620, .8, { up: T * .24, down: T * .3, of: brown }); rush(at, T, vol * .11, 3300, 2700, .9, { up: T * .3, down: T * .35 });
    for (const [r, a] of [[1, .11], [2.005, .075], [3.01, .03]]) glide((open ? 172 : 214) * r, (open ? 214 : 172) * r, at, T, vol * a, { type: 'triangle', up: T * .22, down: T * .3 });
  };
  const rest = (at, vol) => { thud(at, vol, 88); tick(at + .012, 1500, vol * .16); };
  const WAYS = {
    c: (o, T) => { slide(0, T, .5, o); rest(T - .05, o ? .2 : .34); }, t: (o, T) => { slide(0, T, .54, o); thud(T * .52, .1, 120); rest(T - .05, .3); }, h: (o, T) => { slide(0, T, .54, o); thud(T * .36, .08, 126); thud(T * .68, .1, 116); rest(T - .05, .3); }, q: (o, T) => { slide(0, T, .54, o); thud(T * .52, .09, 120); rest(T - .05, .26); },
    w: (o, T) => { if (o) { slide(0, T * .34, .34, true); tick(T * .3, 1700, .34); rush(T * .34, T * .55, .11, 360, 620, .8, { of: brown, up: .2, down: .3 }); } else { rush(0, T * .6, .11, 620, 360, .8, { of: brown, up: .2, down: .2 }); thud(T * .66, .46, 96); tick(T * .68, 1500, .34); slide(T * .7, T * .3, .3, false); } },
    m: (o, T) => { for (let i = 0; i < 9; i++) tick(T * i / 9, 1150 + i % 3 * 190, .11); rush(0, T, .2, 700, 900, .9, { of: brown, up: T * .2, down: T * .2 }); if (o) thud(T - .05, .24, 120); else { thud(T - .05, .36, 110); tick(T, 1700, .3); } },
    k: (o, T) => { for (let i = 0; i < 22; i++) { const at = T * (i / 22) ** (o ? 1.1 : .92); strike('steel', 980 + i * 83 % 620, at, .09, { out: i % 2 ? HALL.l : HALL.r, long: .55, mallet: .6 }); } clank(T, .4); }
  };
  /* the sign: one bar, or two. Soft under the first lies the fifth, so that it is warm and not sharp */
  const sign = (f, at, vol, long = 1) => { strike('bar', f, at, vol, { out: far, long, mallet: .1 }); strike('bar', f / 2, at, vol * .34, { out: far, long: long * .8, mallet: 0 }); strike('bar', f * .75, at, vol * .12, { out: far, long: long * .8, mallet: 0 }); };
  const ROOM = [
    () => { for (const [at, l] of [[0, .13], [.21, .24]]) for (const f of [415, 523, 622]) { glide(f, f * 1.004, at, l, .05, { type: 'sawtooth', out: far, up: .012, down: .03 }); glide(f * 2, f * 2.01, at, l, .05, { out: far, up: .012, down: .03 }); } },                     // the scooter in the parking
    () => { for (let i = 0; i < 8; i++) strike('brass', 2093 + i % 2 * 14, i * .118 + (i % 3) * .006, .17 + (i % 2) * .06, { out: far, long: 1.15, mallet: .12 }); },                                                                                                              // the puja bell
    () => { rush(0, .36, .16, 1500, 2600, 1.2, { up: .2, down: .1 }); rush(.24, 1.05, .22, 2500, 2850, 3.2, { up: .12, down: .4, out: far }); for (const [r, a] of [[1, .07], [1.006, .05], [2.01, .018]]) glide(1640 * r, 1980 * r, .26, 1, a, { up: .14, down: .42, out: far }); },  // the pressure cooker's whistle
    () => { let at = 0, v = .62; for (const gap of [.42, .36, .3, .24, .18, .12, 0]) { const n = t0(at); for (const [f, g, a, s] of [[300, 190, .6, .11], [640, 410, .7, .08], [1150, 820, .36, .04]]) { const q = ac.createGain(); bell(q, n, s * 1.6, v * a * .6, .002); q.connect(near); osc('sine', f, n, s * 1.7, q, g); } rush(at, .02, v * .3, 1300, 0, .8, { up: .001, down: .016 }); at += gap; v *= .78; } },    // the ball
    () => { for (const [at, f] of [[0, 2100], [.28, 1650], [.56, 2100]]) tick(at, f, .5); for (let i = 0; i < 16; i++) strike('brass', i % 2 ? 1568 : 1319, .84 + i * .05, .13 * Math.min(1, .5 + i * .07), { long: .6, mallet: .3, out: near }); },                                       // the alarm clock
    () => { for (const [i, at] of [0, .09, .2, .27, .4, .47, .58, .71, .78, .9].entries()) { rush(at, .014, .26, 1900 + i * 371 % 900, 0, 1.2, { out: i % 2 ? HALL.l : HALL.r, up: .0008, down: .011 }); thud(at, .07 + i % 3 * .014, 190, i % 2 ? HALL.l : HALL.r); } sign(1318.5, 1.08, .17, .6); },   // typing, sent
    () => { for (const [at, f, o] of [[0, 2349, 'l'], [.2, 2794, 'r'], [.62, 2489, 'l']]) strike('glass', f, at, .22, { out: HALL[o], long: 1.1, mallet: .12 }); },                                                                                                                   // cups
    () => { for (const [at, k] of [[0, 3], [.22, 2], [.44, 2], [.66, 3], [.88, 1], [.99, 1], [1.1, 3], [1.32, 3]]) { if (k & 2) { const n = t0(at); for (const [r, a, s] of [[1, .6, .42], [2.02, .62, .3], [3.1, .42, .18], [4.2, .2, .1]]) { const q = ac.createGain(); bell(q, n, s, .3 * a, .003); q.connect(near); osc('sine', 128 * r, n, s * 1.3, q).frequency.setTargetAtTime(172 * r, n, .07); } } if (k & 1) strike('skin', 392, at, .28, { out: near, mallet: .55 }); } } // the tabla: the left hand bends its tone, the right one rings
  ];
  return {
    ac, mix, far,
    press() { strike('wood', 740, 0, .42, { out: dry, long: .3, mallet: .5 }); strike('glass', 1760, .006, .08, { out: near, long: .5, mallet: 0 }); },
    doors(open) { slide(0, .46, .46, open); rest(open ? .4 : .41, open ? .14 : .3); },
    pass(k) { strike('wood', SCALE[k] * 2, 0, .11, { out: near, long: .7, mallet: .2 }); },
    note(k) { strike('wood', SCALE[k] * 2, 0, .3, { out: far, long: 1.3, mallet: .25 }); },
    chime(up) { sign(1046.5, 0, .26); if (!up) sign(783.99, .42, .22); },
    /* the motor: it winds up, runs and slows down within the T seconds of the ride. Gives back what stops it */
    motor(T, far) {
      const n = t0(0), v = ac.createGain(), lp = ac.createBiquadFilter(), run = far > 1 ? 1.62 : 1.38, all = [], up = Math.min(.5, T * .36); lp.type = 'lowpass'; lp.frequency.setValueAtTime(520, n); lp.frequency.linearRampToValueAtTime(1500, n + up); lp.frequency.setValueAtTime(1500, n + T * .62); lp.frequency.linearRampToValueAtTime(420, n + T); lp.connect(v).connect(near);
      v.gain.setValueAtTime(0, n); v.gain.linearRampToValueAtTime(1, n + up); v.gain.setValueAtTime(1, n + T * .64); v.gain.linearRampToValueAtTime(0, n + T);
      for (const [f, a, type] of [[98, .026, 'triangle'], [98.7, .022, 'triangle'], [196.4, .04, 'sine'], [294, .042, 'sine'], [393, .042, 'sine'], [394.6, .03, 'sine'], [589, .022, 'sine']]) { const g = ac.createGain(), o = osc(type, f * .72, n, T, g); g.gain.value = a; g.connect(lp); o.frequency.setTargetAtTime(f * run, n + .02, up / 2.4); o.frequency.setTargetAtTime(f * .72, n + T * .62, T * .13); all.push(o); }
      const s = ac.createBufferSource(), b = ac.createBiquadFilter(), w = ac.createGain(); s.buffer = brown; s.loop = true; b.type = 'bandpass'; b.Q.value = .7; b.frequency.value = 640; w.gain.value = .1; s.connect(b).connect(w).connect(v); s.start(n); s.stop(n + T + .1); all.push(s);
      return () => { const z = ac.currentTime; try { v.gain.cancelScheduledValues(z); v.gain.setTargetAtTime(0, z, .04); all.forEach(o => o.stop(z + .3)); } catch { /* it had stopped already */ } };
    },
    door(way, open, T = 1.7) { WAYS[way](open, T); },
    room(r) { ROOM[r](); },
    /* a recorded voice, heard through the speaker of the cabin */
    voice(b, from, len) { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = b; v.gain.value = .95; s.connect(v).connect(near); s.start(t0(0), from, len); return s; },
    /* the bell of a flat or of a lift in a film: two bars, as on the landing */
    ding(at = 0) { sign(880, at, .25); sign(1318.5, at + .2, .2, 1.2); },
    /* the music under a film: a soft ground of two tones, a marimba, now and then a bar; the last tones are those of the sign and they end with the picture */
    tune(secs) {
      const B = .44, M = [4, 7, 8, 7, 5, 4, 3, 4, 2, 3, 4, 7, 5, 4, 3, 1], R = [0, 3, 4, 3], end = Math.max(2, secs - 2.6), n = t0(0), pad = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(pad).connect(far);
      pad.gain.setValueAtTime(0, n); pad.gain.linearRampToValueAtTime(.36, n + 1.6); pad.gain.setValueAtTime(.36, n + secs - 1.6); pad.gain.linearRampToValueAtTime(0, n + secs);
      for (const [f, a] of [[130.81, .028], [131.3, .024], [196, .026], [196.6, .02], [261.6, .03], [392.6, .016]]) { const g = ac.createGain(); g.gain.value = a; g.connect(lp); osc('triangle', f, n, secs, g); }
      for (let i = 0; i * B < end; i++) { const k = M[i % 16], soft = i % 4 === 0 ? 1 : i % 2 ? .62 : .8; if (i % 8 !== 7) strike('wood', SCALE[k], .05 + i * B + (i % 2) * .018, .17 * soft, { out: i % 2 ? HALL.l : HALL.r, long: 1.7, mallet: .16 }); if (i % 4 === 0) strike('wood', SCALE[R[(i >> 2) % 4]] / 2, .05 + i * B, .13, { out: near, long: 2.6, mallet: .05 }); if (i % 16 === 8) strike('bar', SCALE[7], .05 + i * B, .07, { out: far, mallet: 0 }); }
      sign(523.25, end, .13); sign(783.99, end + .26, .13); sign(1046.5, end + .52, .16);
    }
  };
}
