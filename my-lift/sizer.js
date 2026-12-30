/* sizer.js: the slider for the size of the app. It lies over the page and is never made smaller, so everybody finds the way back. The work is done in size.js */
import { $, t, ic, keep } from './ui.js';
import { DO } from './state.js';
const Z = window.SIZE, main = $('main'), pct = v => (v - Z.LOW) / (Z.HIGH - Z.LOW) * 100 + '%';
let box = null, trying = 0, frame = 0;
const real = e => { e.style.zoom = 100 / Z.now; };                                       // the panel and the round button keep their size on every setting

/* what stands under the top edge stays there when everything gets another size */
function hold(f) {
  const el = document.elementsFromPoint(innerWidth * .3, innerHeight * .2).find(e => main.contains(e) && e !== main && !e.closest('.dock')), at = el && el.getBoundingClientRect().top / innerHeight; f();
  let n = 0; const back = () => { if (el && el.isConnected && scrollY > 4) scrollBy(0, (el.getBoundingClientRect().top - at * innerHeight) / Z.zoom); if (++n < 3) setTimeout(back, 120); }; requestAnimationFrame(back);
}
function show(v = trying || Z.now) {
  real(box); $('.szp output').textContent = v + '%'; const r = $('#szr'); if (+r.value !== v) r.value = v; r.style.setProperty('--p', pct(v)); r.setAttribute('aria-valuetext', v + '%'); $('.szp .low').hidden = v >= 60;
  $('[data-do=szfit]').setAttribute('aria-pressed', !trying && Z.want === 'fit'); $('[data-do=szfull]').setAttribute('aria-pressed', !trying && Z.want === 100); $('[data-do=szstep][data-v="-5"]').disabled = v <= Z.LOW; $('[data-do=szstep][data-v="5"]').disabled = v >= Z.HIGH;
}
function set(v) { cancelAnimationFrame(frame); hold(() => { if (trying) { trying = 0; Z.try(0, main); } keep({ size: Z.set(v) }); }); show(); label(); way(); }
export const label = () => document.querySelectorAll('.szv').forEach(e => { e.textContent = Z.now + '%'; });
/* everything is small now: a round button that is not */
export function way() { let b = $('.szw'); if (Z.off || !Z.small || box) return b && b.remove(); if (!b) { b = document.createElement('button'); b.className = 'szw'; b.dataset.do = 'size'; b.innerHTML = ic('size'); document.body.append(b); } real(b); b.setAttribute('aria-label', t('sz_t')); }
function close() { if (!box) return; if (trying) set(trying); box.remove(); box = null; way(); const b = $('.szw') || $('.szrow') || $('[data-do=size]'); if (b) b.focus({ preventScroll: true }); }
export function open() {
  if (box) return close(); box = document.createElement('section'); box.className = 'szp'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', t('sz_t'));
  box.innerHTML = `<p class="szh"><b>${t('sz_t')}</b><output for="szr"></output><button class="ic" data-do="szend" aria-label="${t('sz_ok')}">${ic('cross')}</button></p><p class="mut sm">${t('sz_s')}</p>
    <div class="szl"><button class="ic" data-do="szstep" data-v="-5" aria-label="${t('sz_dn')}">${ic('minus')}</button><span><input type="range" id="szr" min="${Z.LOW}" max="${Z.HIGH}" step="5" aria-label="${t('sz_t')}"><i style="--n:${(Z.LOW - Z.LOW) / (Z.HIGH - Z.LOW)}">${Z.LOW}</i><i style="--n:${(70 - Z.LOW) / (Z.HIGH - Z.LOW)}">70</i><i style="--n:${(100 - Z.LOW) / (Z.HIGH - Z.LOW)}">100</i><i style="--n:${(Z.HIGH - Z.LOW) / (Z.HIGH - Z.LOW)}">${Z.HIGH}</i></span><button class="ic" data-do="szstep" data-v="5" aria-label="${t('sz_up')}">${ic('plus')}</button></div>
    <p class="low" role="status" hidden>${t('sz_low')}</p><div class="duo"><button class="b pale" data-do="szfit">${t('sz_fit')}</button><button class="b pale" data-do="szfull">100%</button></div>`;
  document.body.append(box); way(); show(); const r = $('#szr'); r.addEventListener('input', () => { trying = +r.value === Z.now ? 0 : +r.value; show(+r.value); cancelAnimationFrame(frame); frame = requestAnimationFrame(() => Z.try(trying, main)); }); r.addEventListener('change', () => set(+r.value)); r.focus({ preventScroll: true });
}
Object.assign(DO, { szend: close, szstep: v => set(Z.now + +v), szfit: () => set('fit'), szfull: () => set(100) });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && box) close(); });
addEventListener('hashchange', () => { if (box) close(); });
