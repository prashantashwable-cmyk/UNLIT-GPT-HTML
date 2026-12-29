/* legal.js: is the lift legal that already runs? Three questions about what the new rules want by 28 October 2027, then six about what the law asks today.
   The answers stay on this phone. A link carries the nine letters and the day, never a name. Whoever opens such a link sees the result first and can then check a lift of their own. */
import { LAW, NEW, NONE, goodLaw, ready3, readLaw, writeLaw, sumUp, daysLeft } from './law.js';
import { $, t, ic, img, bar, mem, keep, day, dayOf } from './ui.js';
import './words-team.js';
import './words-legal.js';
import { DO, PAGES, strip, go, draw, asking, waB } from './state.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* the answers of this phone */
export const mine = () => { const m = mem.law; return m && goodLaw(m.s) && /^20\d\d-\d\d-\d\d$/.test(m.at) ? m : { s: NONE, at: dayOf(Date.now()) }; };
/* 29 Dec 2026 · section 11, rule 10(8) · 303 days left */
export const dateLine = at => { const q = day(at); return `${q.n} ${q.m} ${at.slice(0, 4)}`; };
export const where = at => at.map(([k, n]) => t(k === 'act' ? 'qz_act' : 'qz_rule', { n })).join('; ');
export const leftLine = (n = daysLeft()) => t(n > 1 ? 'lg_left' : n === 1 ? 'lg_left1' : n === 0 ? 'lg_left0' : 'lg_past', { n });
/* the first three in one line: how many are missing, or not known */
export function three(s) { const n = sumUp(s).due, d = NEW - n - sumUp(s).three; return n ? [t(n === 1 ? 'lg_3n1' : 'lg_3n', { n }), 'lg_3ns', 'n'] : d ? [t(d === 1 ? 'lg_3d1' : 'lg_3d', { n: d }), 'lg_3ds', 'd'] : [t('lg_3y'), 'lg_3ys', 'y']; }

const PIC = { y: 't_ok', n: 't_no', d: 't_help' }, ANS = [['y', 'yes'], ['n', 'no'], ['d', 'unk']], RULES = 'https://www.ceimah.in/uploads/cie/gallery/media/Maharashtra-Lifts-Escalators-and-moving-walks-Rules-2026.pdf';
const ask1 = ([k, p], i, s) => `<div class="card lgq"><div class="lgh">${img(p)}<p id="lq_${k}"><b>${t('lq_' + k)}</b><small>${t('lh_' + k)}</small></p></div><div class="seg small" role="group" aria-labelledby="lq_${k}">${ANS.map(([a, w]) => `<button class="${a}" data-do="law" data-id="${k}" data-v="${a}" aria-pressed="${s[i] === a}">${t(w)}</button>`).join('')}</div></div>`;
/* what is missing first, then what nobody knows yet; the new ones before the others */
const todo = s => LAW.map((q, i) => [q, i]).filter(([, i]) => 'nd'.includes(s[i])).sort((a, b) => (s[a[1]] === 'd') - (s[b[1]] === 'd') || a[1] - b[1]).map(([[k, p, at], i]) => `<li>${img(p)}<div><b>${t('ln_' + k)}</b><i class="chip ${s[i]}">${t(s[i] === 'n' ? 'lg_no' : 'lg_dk')}</i><p>${t((s[i] === 'n' ? 'la_' : 'lh_') + k)}</p><small>${t(i < NEW ? 'lg_by' : 'lg_now')}: ${where(at)}</small></div></li>`).join('');
const result = s => { const [head, sub, c] = three(s); return `<div class="lgr ${c}" id="lgr" role="status">${img(PIC[c])}<p><b>${head}</b><span>${t(sub)}</span></p></div>`; };
const nine = s => `<ul class="lgl">${LAW.map(([k], i) => `<li>${s[i] === '-' ? '<i></i>' : img(PIC[s[i]], t({ y: 'yes', n: 'no', d: 'unk' }[s[i]]))}<span>${t('ln_' + k)}</span></li>`).join('')}</ul>`;
/* below the questions: what to do, who may do it, and what the law can cost */
const after = s => { const q = sumUp(s), l = todo(s); return `${l ? `<div class="card"><h2>${t('lg_do')}</h2><ol class="lgt">${l}</ol></div>` : q.open ? '' : `<p class="good" style="margin-bottom:14px">${img('t_medal')}<span><b>${t('lg_all9')}</b><br>${t('lg_keep')}</span></p>`}${l && asking() ? `<div class="card"><button class="b gold" data-do="go" data-v="ask/law">${ic('call')}${t('lg_ask')}</button><p class="mut sm" style="margin-top:9px">${t('lg_asks')}</p></div>` : ''}${l ? `<p class="note" style="margin-bottom:12px">${img('p_tech')}<span>${t('lg_who')}</span></p>` : ''}`; };
const foot = () => `<p class="mut sm lgf">${t('lg_fine')}</p><p class="mut sm lgf">${t('lg_note')}</p><a class="b line" href="${RULES}" target="_blank" rel="noopener">${ic('next')}${t('lg_src')}</a>`;
const head = (h, s) => { const n = daysLeft(); return `<div class="bluehead">${bar(1)}<div class="bh"><div><p>${s}</p><h1>${h}</h1></div>${img('t_shield', '', 'width="92"')}</div><div class="lgd">${n > 1 ? `<b>${n}</b><span>${t('lg_left', { n: '' }).trim()}<small>${t('lg_till')}</small></span>` : `<span>${leftLine(n)}<small>${t('lg_till')}</small></span>`}</div></div>`; };
/* the line at the top leads to the enquiry about this lift, once there is something to say */
const top = s => ready3(s) ? strip().replace('data-v="ask"', 'data-v="ask/law"') : strip();

PAGES.legal = {
  help: d => readLaw(d) ? 'legal_in' : 'legal',
  html(d) {
    const o = readLaw(d); if (o) return `${strip()}${head(t('lg_h'), t('lg_in', { d: dateLine(o.at) }))}<div class="pad"><p class="lead" style="margin:2px 2px 12px">${t('lg_ins')}</p>${result(o.s)}<div class="card">${nine(o.s)}</div><button class="b gold" data-do="go" data-v="legal" style="margin-bottom:14px">${t('lg_mine')}</button><p class="note" style="margin-bottom:12px">${img('t_cal')}<span>${t('lg_all3')}</span></p>${foot()}</div><div class="dock">${waB('lgpass', t('lg_send'), ` data-v="${writeLaw(o)}"`)}</div>`;
    const { s } = mine(), r = ready3(s);
    return `${top(s)}${head(t('i_legal'), t('lg_s'))}<div class="pad"><p class="lgw">${t('lg_all3')}</p>${LAW.slice(0, NEW).map((q, i) => ask1(q, i, s)).join('')}${r ? `${result(s)}<h2 class="wh">${t('lg_six')}</h2>${LAW.slice(NEW).map((q, i) => ask1(q, i + NEW, s)).join('')}${after(s)}` : ''}${foot()}${s === NONE ? '' : `<button class="b line" data-do="lgagain" style="margin-top:10px">${t('lg_again')}</button>`}</div>${r ? `<div class="dock duo"><button class="b line" data-do="go" data-v="make/lboard">${t('lg_a4')}</button>${waB('lgsend', t('lg_send'))}</div>` : ''}`;
  }
};
Object.assign(DO, {
  law: (v, b) => {
    const i = LAW.findIndex(q => q[0] === b.dataset.id), was = mine().s; if (i < 0 || !'ynd'.includes(v)) return; const s = was.slice(0, i) + v + was.slice(i + 1); keep({ law: { s, at: dayOf(Date.now()) } }); draw(true);
    if (!ready3(was) && ready3(s)) $('#lgr')?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  },
  lgagain: () => { keep({ law: null }); draw(false); scrollTo(0, 0); },
  lgsend: () => go('make/legal'), lgpass: d => go('make/legal/' + d)
});
