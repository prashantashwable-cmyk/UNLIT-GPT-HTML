/* My Lift, the sounds (my-lift/tones.js): every sound is played into memory and measured. A sound that is silent, too loud, that clips, that a phone's small speaker cannot play,
   or that stands out from the others fails. Usage: node tests/mylift-sound.test.js */
const assert = require('assert'), { start, chrome } = require('./mylift-lib.js');
/* name, seconds, how loud it may be (the loudest 50 ms, dB), how much of it a phone must be able to play (above 350 Hz) */
const ALL = [['press', 1, -27, -18, .9], ['pass', 1, -36, -26, .9, 3], ['note', 2, -25, -16, .9, 4], ['chime', 3, -20, -12, .9, true], ['chime', 3.5, -18, -11, .9, false], ['doors', 1.5, -24, -14, .45, true], ['doors', 1.5, -19, -11, .4, false], ['motor', 4, -22, -14, .5, 2.5, 3],
  ...[...'cthqwmk'].flatMap(w => [true, false].map(o => ['door', 3, -25, -10, w === 'w' && !o ? .35 : .6, w, o])), ...[0, 1, 2, 3, 4, 5, 6, 7].map(r => ['room', 3.5, -22, -10, r === 3 || r === 7 ? .35 : .7, r]), ['ding', 4, -19, -11, .9], ['tune', 14, -21, -12, .4, 12]];
(async () => {
  const W = await start(), b = await chrome(); let bad = 0; const p = await (await b.newContext()).newPage(); await p.goto(W.url + 'config.json');
  const got = await p.evaluate(async all => { const { kit } = await import('/my-lift/tones.js'), R = 32000; return Promise.all(all.map(async ([name, s, , , , ...a]) => {
    const O = new OfflineAudioContext(2, R * s, R); kit(O, O.destination)[name](...a); const B = await O.startRendering(), x = B.getChannelData(0), y = B.getChannelData(1), m = x.map((v, i) => (v + y[i]) / 2), n = R / 20;
    let peak = 0, loud = 0, end = 0, wide = 0, full = 0, part = 0; for (let i = 0; i < x.length; i++) { peak = Math.max(peak, Math.abs(x[i]), Math.abs(y[i])); wide += (x[i] - y[i]) ** 2; }
    for (let i = 0; i + n <= m.length; i += n) { let e = 0; for (let k = i; k < i + n; k++) e += m[k] ** 2; loud = Math.max(loud, e / n); if (i + 2 * n > m.length) end = e / n; }
    /* what a phone plays: a steep high pass at 350 Hz */
    const P = new OfflineAudioContext(1, m.length, R), q = P.createBuffer(1, m.length, R), src = P.createBufferSource(); q.copyToChannel(m, 0); src.buffer = q; let o = src; for (const Q of [.54, 1.31]) { const f = P.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 350; f.Q.value = 20 * Math.log10(Q); o.connect(f); o = f; } o.connect(P.destination); src.start(); const z = (await P.startRendering()).getChannelData(0);
    for (let i = 0; i < m.length; i++) { full += m[i] ** 2; part += z[i] ** 2; } const dB = v => Math.round(100 * Math.log10(v + 1e-12)) / 10; return { peak, loud: dB(loud), end: dB(end), wide: Math.sqrt(wide / m.length), phone: part / full };
  })); }, ALL);
  for (const [i, [name, , lo, hi, phone, ...a]] of ALL.entries()) { const q = got[i], n = name + ' ' + a.join(' '); try {
    assert(q.loud >= lo && q.loud <= hi, `${n}: ${q.loud} dB, wanted ${lo} to ${hi}`); assert(q.peak < .9, `${n}: clips (${q.peak})`); assert(q.end < -50, `${n}: is cut off at the end (${q.end} dB)`); assert(q.phone >= phone, `${n}: a phone plays only ${Math.round(q.phone * 100)} % of it`); assert(q.wide > 1e-5, `${n}: stands in no room`);
  } catch (e) { bad++; console.log('FAILED ' + e.message); } }
  await b.close(); await W.close(); console.log(bad ? 'FAILED' : `PASSED ${ALL.length} sounds: none clips, none is cut off, a phone's speaker can play all of them`); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAILED', e); process.exit(1); });
