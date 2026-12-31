/* ui.js: small helpers every page uses: words, signs, numbers, sharing. */
import { W } from './words.js';
import { inr, lakh } from './engine.js';
export const LANGS = ['mr', 'hi', 'en'], LNAME = { mr: 'मराठी', hi: 'हिन्दी', en: 'English' };
const IX = { en: 0, hi: 1, mr: 2 };
export const ROOT = new URL('./', import.meta.url).href;
export const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const SAFE = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => SAFE[c]);

/* the page "watch one order" shows the real pages in frames, and gives each frame a memory and a server of its own */
export const DEMO = (() => { try { return window.parent !== window && window.parent.myliftDemo || null; } catch { return null; } })();   // a frame on somebody else's site: not ours, no demo
/* what this phone remembers */
const KEY = 'mylift';
function load() { if (DEMO) return DEMO.mem(window.name); try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } }   // a private window: the app works without it
export const mem = load();
export function keep(o) { Object.assign(mem, o); if (DEMO) return; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* nothing to keep it in */ } }
/* the door (selfie.js): a selfie at every opening. Going from page to page or reloading is the same visit; a new opening, or half an hour in another program, is a new one */
const IN = 'mylift-in', AWAY = 18e5; let came = 0; try { came = +sessionStorage.getItem(IN) || 0; } catch { /* then only this page knows */ } if (Math.abs(Date.now() - came) > AWAY) came = 0;
export const shut = () => !DEMO && !came;
export const enter = yes => { came = yes ? Date.now() : 0; try { if (came) sessionStorage.setItem(IN, came); else sessionStorage.removeItem(IN); } catch { /* nothing to keep it in */ } };
/* true: away for so long that the door is shut again */
export const overdue = () => !DEMO && !!came && Math.abs(Date.now() - came) > AWAY;
export const rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');

const phoneLang = { hi: 'hi', en: 'en' }[(navigator.language || 'mr').slice(0, 2)] || 'mr';
export let lang = LANGS.includes(mem.lang) ? mem.lang : phoneLang;
export function setLang(l) { if (LANGS.includes(l)) { lang = l; keep({ lang: l }); } document.documentElement.lang = lang; }
/* a word in the language of this phone. {x} is filled in; everything that goes in is made safe. */
export function t(k, v) {
  const a = W[k]; if (!a) { console.error('no word for', k); return k; }
  const s = a[IX[lang]]; return v ? s.replace(/\{(\w+)\}/g, (_, n) => esc(v[n])) : s;
}
export function tIn(l, k, v) { const o = lang; lang = l; const s = t(k, v); lang = o; return s; }
export const br = s => esc(s).replace(/\n/g, '<br>');
export const L = n => '₹' + lakh(n) + ' ' + t('lakh');
export { inr };

/* signs */
const P = {
  back: 'M15 5l-7 7 7 7', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', tick: 'M5 12.5l4.5 4.5L19 7.5', cross: 'M7 7l10 10M17 7L7 17', up: 'M12 19V6M6 11l6-6 6 6', next: 'M5 12h13M12 6l6 6-6 6',
  speak: 'M4 10v4h3.5L12 18V6l-4.500 4zM15.500 9.200a4 4 0 010 5.600M18 6.800a7.500 7.500 0 010 10.400',
  call: 'M6.500 4h3l1.500 4-2 1.500a11 11 0 005.500 5.500l1.500-2 4 1.500v3a2 2 0 01-2 2A15.500 15.500 0 014.500 6a2 2 0 012-2z',
  pin: 'M12 21s-6.500-6-6.500-11a6.500 6.500 0 0113 0c0 5-6.500 11-6.500 11zM12 12.300a2.300 2.300 0 100-4.600 2.300 2.300 0 000 4.600z',
  turn: 'M4 12c0-2.200 3.600-4 8-4s8 1.800 8 4-3.600 4-8 4M14.500 13.200L12 16l2.700 2.600', share: 'M12 15V4M8 7.500L12 3.500l4 4M5 13v6h14v-6', lock: 'M7 11V8a5 5 0 0110 0v3M5.500 11h13v9h-13z',
  play: 'M8 5l11 7-11 7z', pause: 'M8.500 5.500v13M15.500 5.500v13', aim: 'M12 3.500a8.500 8.500 0 100 17 8.500 8.500 0 000-17zM12 8a4 4 0 100 8 4 4 0 000-8zM12 12h.01',
  bell: 'M6 16.500V11a6 6 0 0112 0v5.500l1.500 2h-15zM10 20.500a2.200 2.200 0 004 0', nobell: 'M6 16.500V11a6 6 0 0112 0v5.500l1.500 2h-15zM10 20.500a2.200 2.200 0 004 0M4 3.500l16 17', big: 'M4 9.500V4h5.500M20 9.500V4h-5.500M4 14.500V20h5.500M20 14.500V20h-5.500', small: 'M9.500 4v5.500H4M14.500 4v5.500H20M9.500 20v-5.500H4M14.500 20v-5.500H20', size: 'M13.500 4.500h6v6M10.500 19.500h-6v-6M19 5l-6 6M5 19l6-6', map: 'M9 4L4 6v14l5-2 6 2 5-2V4l-5 2zM9 4v14M15 6v14', cam: 'M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 16.500a3.300 3.300 0 100-6.600 3.300 3.300 0 000 6.600z'
};
const WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.510-5.260c.001-5.450 4.436-9.884 9.888-9.884 2.640 0 5.122 1.030 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.450-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.050 0C5.495 0 .160 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.480-8.413z"/></svg>';
export const ic = n => n === 'wa' ? WA : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + P[n] + '"/></svg>';
export const img = (n, alt = '', more = '') => '<img src="' + ROOT + 'img/' + n + '.webp" alt="' + esc(alt) + '" ' + more + '>';

/* the company. Its name is written the same in every language, as on its board; AIEC is drawn, so it looks the same everywhere (the sign itself is icon.svg) */
export const CO = 'ALL INDIA ELEVATORS COMPANY', AIEC = ['M60 470L106 352H138L184 470H151L142 446H102L93 470ZM111 420H133L122 389Z', 'M209 352V470M319 367H258V455H319M258 411H310M434 384A52 45 0 1 0 434 438'];
export const letters = (cls, box, at) => '<svg class="' + cls + '" viewBox="' + box + '" aria-hidden="true"><g transform="' + at + '"><path d="' + AIEC[0] + '" fill="currentColor" fill-rule="evenodd"/><path d="' + AIEC[1] + '" fill="none" stroke="currentColor" stroke-width="30" stroke-linejoin="round"/></g></svg>';
export const brand = (first = 'AIEC') => '<img src="' + ROOT + 'icon.svg" alt=""><span><b>' + first + '</b><small>' + CO + '</small></span>';
/* how big everything is on this screen: a row at the foot of every page, and a sign in the bar where there is room */
export const sizeRow = () => window.SIZE && !SIZE.off ? '<button class="szrow" data-do="size">' + ic('size') + '<span>' + t('sz_t') + '</span><b class="szv">' + SIZE.now + '%</b></button>' : '';
export const sizeB = () => window.SIZE && !SIZE.off ? '<button class="ic szb" data-do="size" aria-label="' + t('sz_t') + '">' + ic('size') + '</button>' : '';
/* what this page is for: help.js fills it in after the page stands */
export const helpAt = () => '<section class="hlp" id="help" aria-labelledby="hlpt" hidden></section>';
/* the last lines of every page: what it is for, how big it is, whose app it is */
export const cofoot = () => helpAt() + sizeRow() + '<button class="coft" data-do="go" data-v="about">' + '<img src="' + ROOT + 'icon.svg" alt=""><span><b>' + CO + '</b><small>AIEC. ' + t('co_in') + '</small></span>' + ic('next') + '</button>';

/* the top bar: sign or back, voice, language. The sign leads home, on the first page to who we are */
export function bar(back) {
  const left = back
    ? '<button class="ic" data-do="back" aria-label="' + t('back') + '">' + ic('back') + '</button><button class="brand in" data-do="home">' + brand() + '</button>'
    : '<button class="brand" data-do="go" data-v="about">' + brand(t('app')) + '</button>';
  return '<header class="bar' + (back ? '' : ' first') + '">' + left + sizeB() + '<button class="ic" data-do="speak" aria-label="' + t('speak') + '">' + ic('speak') + '</button><button class="ic" data-do="lang" aria-label="' + t('langb') + '">' + { mr: 'म', hi: 'हि', en: 'EN' }[lang] + '</button></header>';
}
export const stepper = (id, v, a, b) => '<span class="step"><button data-do="step" data-id="' + id + '" data-v="-1" aria-label="' + t('less1') + '"' + (v <= a ? ' disabled' : '') + '>' + ic('minus') + '</button><output id="' + id + '">' + v + '</output><button data-do="step" data-id="' + id + '" data-v="1" aria-label="' + t('more') + '"' + (v >= b ? ' disabled' : '') + '>' + ic('plus') + '</button></span>';
export function toast(s) {
  $$('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = s; (document.querySelector('dialog[open]') || document.body).append(d); setTimeout(() => d.remove(), 3600);
}

/* dates, always the Indian day */
export function day(d) { const x = new Date(d + 'T12:00:00Z'); return { w: t('dow').split(' ')[x.getUTCDay()], n: x.getUTCDate(), m: t('mon').split(' ')[x.getUTCMonth()] }; }
export const dayOf = ms => new Date(ms + 5.5 * 36e5).toISOString().slice(0, 10);

/* WhatsApp: a text with the link. The person chooses to whom. The app itself never sends anything to anybody. */
export const waLink = text => 'https://wa.me/?text=' + encodeURIComponent(text);

/* how fast the voice reads: one and a half times as fast as it was spoken, unless the person has chosen otherwise */
export const pace = () => [1, 1.5, 2].includes(mem.pace) ? mem.pace : 1.5, setPace = v => keep({ pace: v });
/* reading aloud with the phone's own voice; a second tap stops it */
export function say(el) {
  const s = window.speechSynthesis; if (!s) return; if (s.speaking) return s.cancel();
  const box = /^(H1|H2|P|LI|B|SMALL|BUTTON|SPAN|DIV)$/;
  const txt = $$('h1,h2,p,li,b,small,button,span', el).filter(x => x.offsetParent && !x.closest('.bar,.prac,.hlp,[aria-hidden=true]') && ![...x.children].some(c => box.test(c.tagName))).map(x => x.textContent.trim()).filter(Boolean).join('. ');
  speak(txt, pace());
}
export function speak(txt, fast = 1) {
  const s = window.speechSynthesis; if (!s) return; s.cancel(); dispatchEvent(new Event('mlvoice'));                            // a recording that is being read waits (help.js)
  const u = new SpeechSynthesisUtterance(txt), v = s.getVoices(), want = { mr: ['mr', 'hi'], hi: ['hi'], en: ['en-IN', 'en'] }[lang];
  u.voice = want.map(w => v.find(x => x.lang.replace('_', '-').toLowerCase().startsWith(w.toLowerCase()))).find(Boolean) || null;
  u.lang = u.voice ? u.voice.lang : { mr: 'mr-IN', hi: 'hi-IN', en: 'en-IN' }[lang]; u.rate = .95 * fast; s.speak(u); return u;
}
