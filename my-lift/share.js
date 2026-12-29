/* share.js: everything about sending. The address of a card, the phone's own share sheet, the count of what was sent.
   The app never sends anything by itself: the person presses, the phone asks to whom. */
import { ROOT, lang, mem, keep, rnd, t, toast, waLink } from './ui.js';
import { hit } from './net.js';

/* every kind of link has its own folder, because WhatsApp shows the picture and the headline it finds there. [folder, is it the folder's main kind] */
export const FOLD = { vote: 'v', notice: 'v', stairs: 's', steps: 's', film: 'f', lift: 'l', quo: 'l', paati: 'p', poll: 'q', carry: 'c', photo: 'h', fam: 'm', follow: 't', floor: 't', gate: 't', done: 't', album: 't', plate: 'x', near: 'n', fest: 'e', rush: 'b', sqft: 'b', date: 'b', quote: 'b', arch: 'b', box: 'b', plan: 'b', bill: 'u', sun: 'y', docs: 'g', form: 'g', door: 'd', doors: 'r', job: 'j', fit: 'j', quiz: 'k', board: 'k', guess: 'z', ac: 'z', legal: 'i', lboard: 'i' };
export const MAIN = { v: 'vote', s: 'stairs', f: 'film', l: 'lift', p: 'paati', q: 'poll', c: 'carry', h: 'photo', m: 'fam', t: 'follow', x: 'plate', n: 'near', e: 'fest', b: 'arch', d: 'door', r: 'doors', u: 'bill', y: 'sun', g: 'docs', j: 'job', k: 'quiz', z: 'guess', i: 'legal', a: 'app' };
const ANY = ['ride', 'button', 'draw', 'farewell'];          // these live in the folder of the app itself
export const myCode = () => { if (!mem.code) keep({ code: rnd(6) }); return mem.code; };
/* d = what is on the card, in a few letters. The words of a lift door stand after the #: a browser never sends that part to any server. */
export function link(kind, d = '') {                       // the builders' question stands in the builders' folder
  const f = kind === 'poll' && d === 'two' ? 'b' : FOLD[kind] || 'a', q = []; if (MAIN[f] !== kind) q.push('k=' + kind); if (d && kind !== 'door') q.push('d=' + d); q.push('r=' + myCode());
  return ROOT + f + '/' + (lang === 'mr' ? '' : lang + '/') + '?' + q.join('&') + (d && kind === 'door' ? '#' + d : '');
}
/* the other way round: which page does this address open? */
export function readLink(u) {
  const p = u.pathname.slice(new URL(ROOT).pathname.length).split('/').filter(Boolean); if (!Object.hasOwn(MAIN, p[0])) return null;
  const q = u.searchParams, want = q.get('k') || '', k = Object.hasOwn(FOLD, want) || ANY.includes(want) ? want : MAIN[p[0]], ok = s => /^[A-Za-z0-9_.~-]{0,1500}$/.test(s || '') ? s || '' : '';
  return { kind: k, d: k === 'door' ? ok(u.hash.slice(1)) : ok(q.get('d')), r: /^[a-z0-9]{1,12}$/.test(q.get('r') || '') ? q.get('r') : '', lang: ['hi', 'en'].includes(p[1]) ? p[1] : 'mr' };
}

const sent = kind => { hit('share', { c: kind, ...(mem.sent ? {} : { f: 1 }) }); keep({ sent: 1, won: 1 }); dispatchEvent(new Event('won')); };
export const canFiles = f => { try { return !!(navigator.canShare && navigator.canShare({ files: f })); } catch { return false; } };
export function saveFile(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }

/* a text with a link, and a picture or a film if there is one. Gives back how it went: 'sheet', 'wa' or '' when the person changed their mind */
export async function send(kind, text, url, file) {
  const all = text + '\n' + url; if (file && !Array.isArray(file)) file = [file];
  try {
    if (file && canFiles(file)) { await navigator.share({ files: file, text: all }); sent(kind); return 'sheet'; }
    if (!file && navigator.share) { await navigator.share({ text: all }); sent(kind); return 'sheet'; }
  } catch (e) { if (e && e.name === 'AbortError') return ''; console.warn(e); }
  if (file) { for (const f of file) saveFile(f, f.name); toast(t('saved_pic')); }                       // a computer or an old phone: the picture is saved, WhatsApp opens with the text
  open(waLink(all), '_blank', 'noopener'); sent(kind); return 'wa';
}
export async function copy(s) { try { await navigator.clipboard.writeText(s); toast(t('copied')); return true; } catch { return false; } }
