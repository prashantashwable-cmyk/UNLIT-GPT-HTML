/* wa.js: WhatsApp to customers on the owner's page: the card (what is still needed, handing in the messages, on and off), and what stands with one enquiry: how far each message is, and what the customer answered. */
import { esc, t, ic, day, dayOf, lang, toast } from '../ui.js';
import { conf } from '../net.js';
import { sheet, shut } from '../sheet.js';
import { DO } from '../state.js';
import { KINDS, words } from '../wa-texts.js';
import '../words-wa.js';

const BAD = ['REJECTED', 'PAUSED', 'DISABLED'], KEYS = { WA_PHONE_ID: 'Phone number ID', WA_ACCOUNT_ID: 'WhatsApp Business Account ID', WA_TOKEN: 'System user access token (permanent)', WA_SECRET: 'App secret', WA_VERIFY: '' };
let said = '', at = '';
const when = s => { const d = new Date(s), q = day(dayOf(s)); return `${q.n} ${q.m}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
export function waBox(d, open) {
  const w = d.wa; if (!w) return ''; const ready = !w.need.length, all = Object.entries(w.tpl || {}), good = all.filter(q => q[1] === 'APPROVED').length, bad = all.filter(q => BAD.includes(q[1])).map(([k]) => { const [a, l] = k.split('.'); return `${t('wa_' + a)} (${l})`; }), asks = !!(d.cfg.ask && d.cfg.ask.on);
  return `<div class="card" id="wabox"><h2>${t('wa_t')} <i class="chip ${w.on ? 'st_won' : 'est'}">${t(w.on ? 'wa_on' : 'wa_hand')}</i></h2><p class="mut" style="margin:-4px 0 10px">${t(w.on || ready ? 'wa_son' : 'wa_shand')}</p>
    ${w.on ? `<p style="margin-bottom:10px"><b>${t('wa_today', { n: w.sent })}</b></p>` : ''}${said ? `<p class="err" style="margin-bottom:10px">${t('wa_err', { e: esc(said) })}</p>` : ''}
    <div class="col">${ready ? `${all.length ? `<p><b>${t('wa_tpl', { n: good })}</b>${bad.length ? `<br>${t('wa_tbad', { l: esc(bad.join(', ')) })}` : ''}</p>` : ''}${good < 12 ? `<button class="b ${all.length ? 'pale' : 'gold'}" data-do="watpl">${t(all.length ? 'wa_look' : 'wa_give')}</button>` : ''}${w.on ? '' : asks ? good ? `<button class="b gold" data-do="wago">${ic('wa')}${t('wa_go')}</button>` : '' : `<p class="note"><span>${t('wa_first')}</span></p>`}` : ''}
    <button class="b line" data-do="wasee">${t('wa_see')}</button>${w.on ? `<button class="b line" data-do="wastop">${t('wa_stop')}</button>` : ''}</div>
    ${ready ? '' : `<details class="det" data-fold="wahow"${open.wahow ? ' open' : ''}><summary><span>${t('wa_how')}</span></summary><div class="in"><ol style="padding-left:24px;list-style:decimal;display:grid;gap:12px"><li>${t('wa_h1')}</li><li>${t('wa_h2')}</li><li>${t('wa_h3')}<br>${Object.entries(KEYS).map(([k, s]) => `<span style="display:block;margin:6px 0"><code>${k}</code>${w.need.includes(k) ? '' : ' ✓'}<small class="mut" style="display:block">${s || t('wa_word')}</small></span>`).join('')}<b>${t('wa_never')}</b></li><li>${t('wa_h4')}<button class="b pale" data-do="wacopy" style="margin-top:8px">${t('wa_copy')}</button></li><li>${t('wa_h5')}</li></ol></div></details>`}</div>`;
}
/* the message that fits the step an enquiry has reached; before a day is fixed it is a question, not one of the four */
export const nextOf = q => q.s === 'visit' && q.visit ? 'visit' : q.s === 'won' ? 'won' : '';
export function waOf(q, d) {
  const w = q.wa, log = w && w.log || [], back = w && w.back || [], bad = log.some(m => m.s === 'fail'); if (!w) return d.wa && d.wa.on ? `<p class="mut sm" style="margin-top:8px">${t('wa_no')}</p>` : '';
  return `${back.length ? `<div class="said"><b>${t('wa_back')}</b>${back.map(m => `<br><small>${when(m.t)}</small> ${esc(m.text)}`).join('')}</div>` : ''}${log.length ? `<ul class="facts" style="margin-top:8px">${log.map(m => `<li><small>${when(m.t)}</small><b>${t('wa_' + m.k)}: ${t('wa_' + m.s)}${m.s === 'read' || m.s === 'delivered' ? ' ✓' : ''}</b>${m.s === 'fail' && m.err ? `<small>${esc(m.err)}</small>` : ''}</li>`).join('')}</ul>` : ''}${bad ? `<p class="mut sm">${t('wa_failh')}</p>` : ''}${w.off ? `<p class="mut sm" style="margin-top:8px">${t('wa_off')}</p>` : ''}`;
}
export const auto = (q, d) => !!(d.wa && d.wa.on && q.wa && !q.wa.off);
export function wireWa(V, { send, doing, ask, draw }) {
  const EX = { name: 'Asha Patil', no: '48213', when: 'e' };
  Object.assign(DO, {
    watpl: doing(async () => { said = ''; const r = await send({ k: 'watpl' }, 'ow_saved'); said = r.waerr || ''; draw(true); }),
    wago: doing(() => send({ k: 'waon', on: true }, 'wa_on')), wastop: () => ask(t('wa_stop') + '?', 'wastopnow', '', t('wa_stop'), 1), wastopnow: doing(async () => { await send({ k: 'waon', on: false }, 'wa_hand'); shut(); }),
    wasee: () => { const c = V.d.cfg.ask || {}; sheet(`<h2 style="margin-top:0">${t('wa_see')}</h2>${KINDS.map(k => `<p style="margin:14px 0 4px"><b>${t('wa_' + k)}</b></p><p class="said">${esc(words(k, { ...EX, lang, visit: dayOf(Date.now() + 864e5) }, c.tel || '9800000000'))}</p>`).join('')}<button class="b line" data-do="shut" style="margin-top:14px">${t('close')}</button>`); },
    wacopy: doing(async () => { at = at || (await conf()).server + '/wa'; try { await navigator.clipboard.writeText(at); toast(t('copied')); } catch { sheet(`<p style="overflow-wrap:anywhere;user-select:all">${esc(at)}</p><button class="b line" data-do="shut" style="margin-top:12px">${t('close')}</button>`); } })
  });
}
