/* tower.js: an order is a lift shaft: every step is a floor, and the cabin stands where the work is. The order page and the page for the family show the same. */
import { t, img, ic, day, dayOf } from './ui.js';
export const STEPS = [['check', 't_tape'], ['sign', 't_pen'], ['draw', 't_plan'], ['permit', 't_bank'], ['rails', 't_rail'], ['doors', 't_door'], ['motor', 't_motor'], ['tests', 't_shield'], ['lic', 't_paper'], ['key', 't_key']];
const last = {};                                          // where the cabin stood when it was seen last: it rides on from there
export const dm = ms => { const q = day(dayOf(ms)); return `${q.n} ${q.m}`; };
export function tower(id, floors, at) {
  const a = Math.max(0, Math.min(STEPS.length - 1, at)), lv = STEPS.map(([k, p], i) => { const f = floors.find(q => q.k === k), done = !!(f && f.t) && i < at, cur = i === at; return `<li class="lvl${done ? ' done' : cur ? ' cur' : ''}"><span class="sh"></span><span class="rm">${img(p)}<span>${t('st_' + k)}${done ? `<small>${dm(f.t)}</small>` : cur ? `<small>${t('fo_now')}</small>` : ''}</span>${done ? ic('tick') : ''}</span></li>`; }).reverse().join('');
  return `<ol class="tower" data-tower="${id}" data-at="${a}" style="--at:${last[id] === undefined ? a : last[id]}">${lv}<li class="car" aria-hidden="true">${img('cab6')}</li></ol>`;
}
/* after the page is drawn: the cabin rides to its floor */
export function rideTower() { const e = document.querySelector('[data-tower]'); if (!e) return; const id = e.dataset.tower, to = e.dataset.at; requestAnimationFrame(() => requestAnimationFrame(() => { e.style.setProperty('--at', to); last[id] = +to; })); }
