/* sheet.js: a sheet that comes up from below, over the page. The back button and a tap beside it close it. */
import { $$, t, ic } from './ui.js';
import { DO } from './state.js';
export function sheet(html, { full = false, closed } = {}) {
  const d = document.createElement('dialog'); d.className = 'shd' + (full ? ' full' : ''); d.innerHTML = `<div class="shb"><button class="ic shx" data-do="shut" aria-label="${t('close')}">${ic('cross')}</button>${html}</div>`; document.body.append(d);
  d.addEventListener('close', () => { d.remove(); closed && closed(); }); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.showModal(); return d;
}
export const shut = () => $$('dialog.shd').forEach(d => d.close());
DO.shut = shut;
addEventListener('hashchange', shut);
