/* number.js: "leave your number, we call": one field, one button. The lift and its price go along, so nobody has to say them again.
   Here too: how an enquiry is sent, for this sheet and for the long form (ask.js). */
import { LIFT, cleanLift, quoteNo } from './engine.js';
import { $, esc, t, img, ic, mem, keep, lang, rnd, toast } from './ui.js';
import './words-ask.js';
import { S, DO, app, go, busy, tel, quoFor, asking, gplus, quote, show, soc, restrip, draw } from './state.js';
import { api, getBook } from './net.js';
import { sheet, shut } from './sheet.js';
import { step } from './steps.js';

/* what the customer chose: it belongs to every enquiry about a new lift */
export const liftOf = () => { const q = quoFor(S.lift); return { lift: cleanLift({ ...LIFT, ...S.lift }), deals: Object.fromEntries(Object.entries(S.deals).filter(([, x]) => x)), lang, r: mem.ref || '', ...(q ? { quo: { at: q.at, no: q.no, seal: q.seal } } : {}) }; };
/* the key is made here and kept until the answer is there: the same words sent again over a weak network stay one enquiry, other words are a new one. What is in more (a picture, a place) does not count: it is a little different each time */
export async function post(body, more = {}) {
  const s = JSON.stringify(body); if (!mem.askk || mem.askk.s !== s) keep({ askk: { k: rnd(24), s } }); const k = mem.askk.k;
  let r; try { r = await api('/ask', { k, ...body, ...more }, 40000); } catch (e) { if (e.code === 'gone') keep({ askk: null }); if (e.code === 'off') { toast(t('e_off')); try { S.shop = await getBook(true); } catch { /* the page stays */ } if (!asking()) { shut(); go(''); } throw { shown: 1 }; } throw e; }
  const { name, phone, area } = body; keep({ asks: [{ id: r.ask.id, k, no: r.ask.no, t: r.ask.t }, ...(mem.asks || []).filter(x => x.id !== r.ask.id)].slice(0, 8), askk: null, who: { ...(mem.who || {}), phone, ...(name ? { name } : {}), ...(area ? { area } : {}) }, won: 1 });
  step('num'); dispatchEvent(new Event('won')); return { r, k };
}
const mine = () => `${gplus(S.lift.stops)}, ${soc() ? '' : t('ppl', { n: S.lift.cap }) + ', '}${show(quote())}`;
export function open() {
  if (!asking()) return go('book'); if (!S.shop.ask.short) return go('ask');          // a server that is older than this page wants the long form
  sheet(`<h2 style="margin-top:0">${t('nu_t')}</h2><p class="mut" style="margin:-4px 0 12px">${mine()}</p><div class="nu"><i>+91</i><input id="nu" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="16" aria-label="${t('nu_t')}" value="${esc((mem.who || {}).phone || '')}"></div><p class="err" id="nue" role="alert" hidden></p>
    <button class="b gold" data-do="numgo" style="margin-top:12px">${ic('call')}${t('nu_b')}</button><p class="mut sm" style="margin-top:12px">${t('nu_s')}</p>`);
  const f = $('#nu'); f.focus(); f.oninput = () => { $('#nue').hidden = true; }; f.onkeydown = e => { if (e.key === 'Enter') $('[data-do=numgo]').click(); };
}
Object.assign(DO, {
  numgo: (v, b) => busy(b, async () => {
    const f = $('#nu'), phone = tel(f.value); if (!phone) { const e = $('#nue'); e.textContent = t('e_phone'); e.hidden = false; return f.focus(); }
    const { r, k } = await post({ short: true, phone, ...liftOf() }); shut();
    sheet(`<div style="text-align:center">${img('t_ok', '', 'width="92" style="margin:0 auto 8px"')}<h2 style="margin:0 0 6px">${t('nu_d')}</h2><p>${t('nu_p')}</p><p class="mut sm" style="margin:8px 0 14px">${t('aq_no', { n: r.ask.no })}</p></div><button class="b gold" data-do="shut">${t('nu_ok')}</button><button class="b line" data-do="go" data-v="a/${esc(r.ask.id)}.${esc(k)}" style="margin-top:10px">${t('nu_see')}</button>`, { closed: () => location.hash.replace(/^#\/?/, '') ? 0 : draw(true) });
  })
});
