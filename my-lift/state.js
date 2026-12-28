/* state.js: what all pages of the customer app share: the chosen lift, the price book, the way from page to page. */
import { LIFT, badLift, price, pack } from './engine.js';
import { $, t, L, bar, ic, mem, keep, toast, ROOT, DEMO, lang, dayOf } from './ui.js';

export const app = $('#app');
export const S = { lift: { ...LIFT }, deals: {}, stair: { who: 'aai', floor: 3, trips: 4, years: 15 }, plan: null, fam: null, poll: null, order: null, slots: null, draft: { part: 'am' }, flat: '', got: null };
if (mem.lift && !badLift({ ...LIFT, ...mem.lift })) S.lift = { ...LIFT, ...mem.lift };
if (mem.stair) Object.assign(S.stair, mem.stair);
/* the price book comes from the order server a moment after the page. A page that asks for B() cannot stand without it; one that only looks at S.shop can.
   So a link to a quiz, a drawing or a card opens at once, also when that server is slow or down */
let shop = null; export const ask = { must: false, want: false, saw: false };
Object.defineProperty(S, 'shop', { enumerable: true, get: () => { ask.saw = true; if (!shop) ask.want = true; return shop; }, set: v => { shop = v; } });
export const soc = () => S.lift.for === 'soc', B = () => { ask.saw = true; if (!shop) ask.must = true; return shop && shop.book; }, practice = () => !shop || shop.practice;
export const gplus = n => t('gplus', { n: n - 1 });
export const strip = () => practice() ? `<p class="prac">${t('prac')}</p>` : '';
/* the price as the owner wants it shown: exact, or from the lowest to the first price */
export const show = p => B().show === 'range' ? `₹${(p.lowTotal / 1e5).toFixed(2)}–${(p.fullTotal / 1e5).toFixed(2)} ${t('lakh')}` : L(p.total);
export const quote = (l = S.lift, d = S.deals) => price(B(), l, d);
export const save = () => keep({ lift: S.lift, stair: S.stair });

/* pages: name → { html(...args), load?(...args), after?(...args), leave?() }.  buttons: name → function(value, button) */
export const PAGES = {}, DO = {};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && Object.hasOwn(DO, b.dataset.do) && !b.disabled) DO[b.dataset.do](b.dataset.v, b, e); });
/* the slider for the size of everything. It is loaded when somebody asks for it, or when all is so small that the way back must be big */
DO.size = () => import('./sizer.js').then(m => m.open()).catch(e => fail(Object.assign(e, { code: 'offline' }))); if (window.SIZE && !SIZE.off && SIZE.small) import('./sizer.js').then(m => m.way()).catch(() => {});
let steps = 0; export const deep = () => steps > 0, nav = { fresh: true };             // fresh: a new page starts at its top; after "back" it stands where it was left
export const go = h => { if (DEMO) return swap(h); steps++; nav.fresh = true; if (location.hash === '#/' + h) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = '#/' + h; };
export const swap = h => { nav.fresh = true; history.replaceState(null, '', '#/' + h); dispatchEvent(new HashChangeEvent('hashchange')); };
export const back = () => { if (steps > 0) { steps--; history.back(); } else swap(''); };
export const redraw = { f: () => {} }; export const draw = stay => redraw.f(stay);

export const wait = () => `${strip()}${bar(1)}<p class="pad mut" style="text-align:center;padding-top:80px" role="status"><img class="waits" src="${ROOT}icon.svg" alt="">${t('waitw')}</p>`;
/* what went wrong, in the person's language, with a way on */
const KNOWN = ['offline', 'name', 'phone', 'addr', 'slot', 'slow', 'full', 'stopped', 'setup', 'none', 'key', 'gone', 'taken', 'many', 'pic', 'gstin'];
export const why = e => t('e_' + (KNOWN.includes(e && e.code) ? e.code : 'server'));
export const oops = e => `${strip()}${bar(1)}<div class="pad" style="text-align:center;padding-top:70px"><p class="q" style="justify-content:center;font-size:20px">${why(e)}</p><button class="b gold" data-do="again" style="margin-top:14px">${t('again')}</button><button class="b line" data-do="home" style="margin-top:10px">${t('home_b')}</button></div>`;
export const fail = e => { console.warn(e && (e.code || e)); toast(why(e)); };
/* a button that is working cannot be pressed twice */
export async function busy(b, f) { if (b.dataset.on) return; b.dataset.on = '1'; b.setAttribute('aria-busy', 'true'); try { return await f(); } catch (e) { if (e && e.shown) return; fail(e); } finally { delete b.dataset.on; b.removeAttribute('aria-busy'); } }
/* asks again and again while somebody looks: often at first, then less, then not at all until the page is touched. So a link in many groups does not wear out the server */
export function watch(f, fast = 5000) {
  let on = true, timer = 0, last = Date.now(), sleeping = false; const next = ms => { clearTimeout(timer); timer = setTimeout(loop, ms); };
  const loop = async () => { if (!on) return; const idle = Date.now() - last; if (document.hidden || idle > 24e4) { sleeping = true; return; } try { await f(); } catch { /* the next try may work */ } if (on) next(idle > 6e4 ? fast * 4 : fast); };
  const touch = () => { last = Date.now(); if (sleeping && on && !document.hidden) { sleeping = false; next(200); } }; for (const e of ['pointerdown', 'visibilitychange', 'online']) document.addEventListener(e, touch); addEventListener('online', touch); next(fast);
  return () => { on = false; clearTimeout(timer); for (const e of ['pointerdown', 'visibilitychange', 'online']) document.removeEventListener(e, touch); removeEventListener('online', touch); };
}
/* the ideas: name → page that makes it. A tile shows a small picture of the real card, in the language of the phone */
export const IDEA = { stairs: 'make/stairs', film: 'film', photo: 'make/photo', vote: 'vnew', paati: 'make/paati', guess: 'guess', quiz: 'quiz/home', doors: 'doors', bill: 'make/bill', sun: 'make/sun', carry: 'make/carry', poll: 'poll/ground', ride: 'make/ride', fam: 'fam', button: 'make/button', draw: 'make/draw', farewell: 'make/farewell', door: 'door/house' };
export const tile = ([to, pic, words]) => `<button class="tile" data-do="go" data-v="${to}"><img src="${ROOT}img/i_${pic}_${lang}.webp" alt="" loading="lazy" width="216" height="270"><b>${words}</b></button>`;
/* the orders of this phone, the newest first */
export const orders = () => (mem.orders || []);
export const noteOrder = o => keep({ orders: [{ ...(orders().find(q => q.id === o.id) || {}), ...o }, ...orders().filter(q => q.id !== o.id)].slice(0, 30) });
/* the quotations this phone made or took, as long as their price holds, the newest first. The best one for this very lift goes with the booking */
export const quotes = () => (mem.quos || []).filter(q => dayOf(Date.now()) <= q.until);
export const quoFor = l => quotes().filter(q => q.l === pack(l)).sort((a, b) => a.b - b.b)[0] || null;
export const waB = (act, words, more = '') => `<button class="b wa" data-do="${act}"${more}>${ic('wa')}${words}</button>`;
