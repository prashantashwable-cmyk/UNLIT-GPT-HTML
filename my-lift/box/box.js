/* box.js: the small price box a builder or an architect puts on their own website with one line. It asks nothing about the visitor; its button opens the app with the chosen lift. */
import { LIFT, MINSTOPS, MAXSTOPS, price, pack } from '../engine.js';
import { $, t, L, ic, img, inr, stepper, lang, setLang, LANGS, ROOT, CO } from '../ui.js';
import { S, B, DO, show, strip, gplus, why, asking, rough } from '../state.js';
import { getBook } from '../net.js';
const q = new URLSearchParams(location.search), r = /^[a-z0-9]{1,12}$/.test(q.get('r') || '') ? q.get('r') : '', want = q.get('l'); setLang(LANGS.includes(want) ? want : lang); document.title = t('bx_q');
const X = { ...LIFT };
const url = () => ROOT + 'b/' + (lang === 'mr' ? '' : lang + '/') + '?k=box&d=' + pack(X) + (r ? '&r=' + r : '');
function draw() {
  const p = B() && price(B(), X); $('#app').innerHTML = `${asking() ? '' : strip()}<div class="pbox"><div class="pbh">${img('cab' + (X.cap > 6 ? 8 : X.cap), '', 'width="84" height="98"')}<div><h1>${t('bx_q')}</h1><p class="tot" id="bpr">${p ? B().show === 'range' ? show(p) : inr(p.total) : '…'}</p><p class="mut sm">${gplus(X.stops)}, ${t('allin')}</p>${rough() ? `<p class="estn">${t('est_n')}</p>` : ''}</div></div>
    <div class="rowq"><span>${t('floors_l')}</span>${stepper('stops', X.stops, MINSTOPS, MAXSTOPS)}</div><p class="q">${t('who_rides')}</p><div class="cabs" style="margin-top:0">${[4, 6, 8].map(n => `<button data-do="cap" data-v="${n}" aria-pressed="${X.cap === n}">${t('ppl', { n })}</button>`).join('')}</div>
    <a class="b gold" id="go" href="${url()}" target="_blank" rel="noopener">${t('see_lift')}</a><p class="pbf"><img src="${ROOT}icon.svg" alt="" width="30" height="30">${CO}</p></div>`;
}
Object.assign(DO, { step: v => { X.stops = Math.max(MINSTOPS, Math.min(MAXSTOPS, X.stops + +v)); draw(); $(`[data-do=step][data-v="${v}"]`)?.focus(); }, cap: v => { X.cap = +v; draw(); $(`[data-do=cap][data-v="${v}"]`)?.focus(); } });
draw(); getBook().then(b => { S.shop = b; draw(); }, e => { S.lost = true; draw(); $('#bpr').textContent = why(e); });
