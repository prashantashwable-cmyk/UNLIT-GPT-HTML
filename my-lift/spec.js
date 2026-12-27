/* spec.js: "all details of this lift": the sizes, the machine and the doors in one list. The numbers come from the same rules as the drawings, so the list and the drawing never say two things.
   real = what the engineer measured (w, d, pit, head in mm); without it the usual sizes stand here and the list says so */
import { usual, read, car, doorNeeds, travel, kw, amp, DOORH, SPEED } from './shaft.js';
import { HOME_KG } from './power.js';
import { STD, doorOf, doorWords, openOf } from './doorway.js';
import { t, lang, inr, esc, mem } from './ui.js';
import { S, gplus } from './state.js';
import './words-doors.js';

const mm = n => inr(n).slice(1);
/* the usual shaft for this lift with this door; wider when the door needs it */
export function sizes(l) { const o = { ...usual(l.cap, l.stops), open: openOf(doorOf(l)) }; o.w = Math.max(o.w, doorNeeds(o)); return o; }
/* the drawing this phone made last. When another door was chosen since then, the drawing has the new door; nothing drawn yet: the usual shaft for this lift */
export function lastSizes() { const s = doorOf(S.lift), b = mem.sizes && read(mem.sizes); return b ? (mem.sizedoor || STD) === s ? b : { ...b, open: openOf(s) } : sizes(S.lift); }
export function details(l, real) {
  const o = sizes(l), c = car(o), d = doorWords(doorOf(l), lang), r = real || o, m = n => t('sp_mm', { n: mm(n) });
  return [['sp_for', t('sp_forv', { c: l.cap, k: mm(l.cap * HOME_KG) })], ['sp_fl', t('sp_flv', { g: gplus(l.stops), m: travel(o) / 1000 })], ['sp_sp', t('sp_spv', { n: SPEED })], ['sp_cab', t('sp_cabv', { a: mm(c[0]), b: mm(c[1]), c: t('c_' + l.cabin) })],
    ['sp_dn', t('sp_dnv', { n: l.stops })], ['sp_way', d.way], ['sp_met', d.metal], ['sp_gl', d.glass], ['sp_dw', t('sp_shv', { a: mm(o.door), b: mm(DOORH) })],
    ['sp_mo', t('sp_mov', { k: kw(o) })], ['sp_pw', t('sp_pwv', { a: amp(o) })], ['sp_cut', t('sp_cutv')], ['sp_sh', t('sp_shv', { a: mm(r.w), b: mm(r.d) })], ['sp_pit', m(r.pit)], ['sp_top', m(r.head)]];
}
export const table = (l, real) => `<table class="pbt spec">${details(l, real).map(([k, v]) => `<tr><th scope="row">${t(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table><p class="mut sm" style="margin-top:8px">${t(real ? 'sp_ms' : 'sp_us')}</p>`;
/* the same list, folded: for pages where something else comes first */
export const fold = (l, real, open) => `<details class="card det"${open ? ' open' : ''}><summary>${t('sp_all')}</summary><div class="in">${table(l, real)}</div></details>`;
