/* master.mjs: what a studio does with a voice before it goes out. Takes what voice.py wrote and makes the mp3.
   Less rumble and less of what sounds like a box, more of what makes words clear, no sharp s, quiet and loud words closer together, the highest tones that the
   computer voice does not have added softly, and every recording equally loud (-16 LUFS, measured first, then set, so that nothing pumps). Needs ffmpeg.
   node my-lift/source/master.mjs floors FOLDER     makes voice/floors/<language>.mp3 from FOLDER/<language>/_f0.wav to _f9.wav: a floor in every 2 seconds (SLOT in life.js) */
import { execFile } from 'child_process'; import { promisify } from 'util'; import { writeFileSync, readFileSync } from 'fs';
const run = promisify(execFile), SLOT = 2;
const VOICE = 'aresample=44100:filter_size=64,highpass=f=75:p=2,afftdn=nr=8:nf=-52:tn=1,equalizer=f=220:t=q:w=.9:g=-2.8,equalizer=f=2900:t=q:w=.8:g=2.6,deesser=i=0.3:m=0.4:f=0.5:s=o,acompressor=threshold=-22dB:ratio=2.4:attack=9:release=140:knee=6:makeup=1.6,aexciter=amount=0.55:drive=5:freq=6500:ceil=15000:blend=0', LOUD = 'loudnorm=I=-16:TP=-1.5:LRA=7';
export async function master(wav, mp3) {
  const { stderr } = await run('ffmpeg', ['-hide_banner', '-threads', '1', '-i', wav, '-af', `${VOICE},${LOUD}:print_format=json`, '-f', 'null', '-']), q = JSON.parse(stderr.slice(stderr.lastIndexOf('{'), stderr.lastIndexOf('}') + 1));
  await run('ffmpeg', ['-v', 'error', '-y', '-threads', '1', '-i', wav, '-af', `${VOICE},${LOUD}:linear=true:measured_I=${q.input_i}:measured_TP=${q.input_tp}:measured_LRA=${q.input_lra}:measured_thresh=${q.input_thresh}:offset=${q.target_offset}`, '-ac', '1', '-ar', '32000', '-c:a', 'libmp3lame', '-b:a', '48k', '-map_metadata', '-1', '-fflags', '+bitexact', mp3]);
}
if (process.argv[2] === 'floors') for (const l of ['en', 'hi', 'mr']) {
  const dir = `${process.argv[3]}/${l}/`, all = [...Array(10).keys()].map(k => readFileSync(`${dir}_f${k}.wav`)), rate = all[0].readUInt32LE(24), n = rate * SLOT * 2, d = Buffer.alloc(n * 10);
  all.forEach((w, k) => { const pcm = w.subarray(44), a = new Int16Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + (pcm.length & ~1))); let z = a.length; while (z && Math.abs(a[z - 1]) < 60) z--; if (z > rate * (SLOT - .1)) throw new Error(`${l} ${k}: ${z / rate} s does not fit`); Buffer.from(a.buffer, 0, z * 2).copy(d, n * k + Math.round(rate * .05) * 2); });
  const h = Buffer.from(all[0].subarray(0, 44)); h.writeUInt32LE(36 + d.length, 4); h.writeUInt32LE(d.length, 40); writeFileSync(`${dir}_floors.wav`, Buffer.concat([h, d])); await master(`${dir}_floors.wav`, new URL(`../voice/floors/${l}.mp3`, import.meta.url).pathname); console.log(l, 'floors');
}
