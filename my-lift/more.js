/* more.js: everything that does not stand on the first page */
import './words-more.js';
import { inr } from './engine.js';
import { t, ic, img, bar, lang, ROOT, dayOf } from './ui.js';
import { S, PAGES, IDEA, tile, strip, practice, asking } from './state.js';
import { festNow } from './fest.js';
import { daysLeft } from './due.js';
import { step } from './steps.js';
const LUCK = Math.floor(Math.random() * 97);          // one idea of the rest, another one on every visit

function tiles() {
  const f = festNow(dayOf(Date.now())), all = (S.shop && S.shop.best || Object.keys(IDEA)).filter(k => Object.hasOwn(IDEA, k)), rest = all.slice(3), one = rest.length ? [rest[LUCK % rest.length]] : [];
  return [...(f ? [['make/fest/' + f.k, 'fest_' + f.k, t('mk_new')]] : []), ...[...all.slice(0, 3), ...one].map(k => [IDEA[k], k, t('i_' + k)])];
}
/* how long lifts that already run still have for the new rules */
const lawLeft = () => { const n = daysLeft(); return t(n > 1 ? 'lg_left' : n === 1 ? 'lg_left1' : n === 0 ? 'lg_left0' : 'lg_past', { n }); };
/* everything else, one tap from the first page: what people ask for most as six large tiles, and below them all there is to make and send */
const DOORS = [['make/quo', 't_paper', 'mo_quo'], ['vnew', 't_tower', 'i_vote'], ['legal', 't_shield', 'lg_row'], ['docs', 't_plan', 'mo_docs'], ['all', 't_star', 'mo_fun'], ['about', 't_team', 'co_go']];
PAGES.more = {
  html() {
    const a = S.shop && S.shop.all;
    return `${strip()}<div class="mk">${bar(1)}<div class="pad" style="padding-bottom:4px"><h1 class="h1">${t('mo_h')}</h1></div></div><div class="pad"><div class="doors6">${DOORS.map(([v, p, w]) => `<button data-do="go" data-v="${v}">${img(p)}<b>${t(w)}</b>${v === 'legal' ? `<small>${lawLeft()}</small>` : ''}</button>`).join('')}</div>
    <div class="uh"><h2>${t('mk_t')}</h2><button data-do="go" data-v="all">${t('mk_all')}</button></div><div class="strip">${tiles().map(tile).join('')}</div>
    ${a && a.n ? `<button class="card together" data-do="go" data-v="make/stairs">${img('t_medal', '', 'width="64" height="64"')}<p><b>${t('all_up', { n: inr(Math.floor(a.m / 8849)).slice(1) })}</b><small>${t('all_p', { p: inr(a.n).slice(1) })} ${t('all_me')}.</small></p></button>` : ''}
    <div class="card"><h2>${t('hw_t')}</h2><ol class="how">${[['t_calc', 'hw1'], ['t_tape', 'hw2'], ['t_pen', asking() ? 'hwa3' : 'hw3'], ['t_key', 'hw4']].map(([p, w]) => `<li>${img(p)}<span>${t(w)}</span></li>`).join('')}</ol>${practice() ? `<a class="b pale" href="${ROOT}watch/?l=${lang}">${ic('next')}${t('watch_b')}</a>` : ''}</div>
    <button class="card rowb" data-do="go" data-v="pass">${img('t_team', '', 'width="58"')}<span><b>${t('pass_b')}</b></span>${ic('next')}</button>
    <button class="card rowb" data-do="go" data-v="make/bill">${img('t_calc', '', 'width="58"')}<span><b>${t('mo_bill')}</b></span>${ic('next')}</button>
    <button class="card rowb" data-do="go" data-v="make/sun">${img('t_sun', '', 'width="58"')}<span><b>${t('mo_sun')}</b></span>${ic('next')}</button>
    <button class="card rowb" data-do="go" data-v="b">${img('t_plan', '', 'width="58"')}<span><b>${t('arch_b')}</b></span>${ic('next')}</button>
    <button class="b gold" id="keepb" data-do="keepapp" hidden>${t('keep_b')}</button></div>`;
  },
  after() { step('more'); dispatchEvent(new Event('won')); }          // app.js shows the button "keep this app" when the phone allows it
};
