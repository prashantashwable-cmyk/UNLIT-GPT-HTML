/* poll.js: one question for everybody. One answer from one phone, changeable; the result is seen only after answering. */
import { inr, t, bar, ic, keep } from './ui.js';
import { S, PAGES, DO, go, strip, busy, draw } from './state.js';
import { api, me } from './net.js';

/* w = the question, a = answers [letter, words], tx = what stands in the message with the link */
export const ASK = { ground: { w: 'q_t', a: [['y', 'q_y'], ['h', 'q_h'], ['n', 'q_n']], tx: 'tx_poll' }, two: { w: 'bl_poll', a: [['a', 'q2_a'], ['b', 'q2_b'], ['c', 'q2_c']], tx: 'tx_poll2' } };
PAGES.poll = {
  html(q0) {
    const q = Object.hasOwn(ASK, q0 || '') ? q0 : 'ground', a = ASK[q], r = S.poll && S.poll.q === q ? S.poll.r : null, all = r ? a.a.reduce((n, [k]) => n + (r[k] || 0), 0) : 0, mine = r && r.mine;
    return `${strip()}<div class="mk">${bar(1)}<div class="pad"><h1 class="h1">${t(a.w)}</h1><p class="lead">${mine ? t('q_cnt', { n: inr(all).slice(1) }) : t('q_s')}</p></div></div><div class="pad">${a.a.map(([k, w]) => { const p = all ? Math.round((r[k] || 0) / all * 100) : 0; return `<button class="ans${mine === k ? ' me' : ''}" data-do="answer" data-id="${q}" data-v="${k}" aria-pressed="${mine === k}">${mine ? `<i style="width:${p}%"></i>` : ''}<span>${t(w)}</span>${mine ? `<b>${p}%</b>` : ''}</button>`; }).join('')}</div>
      <div class="dock${mine ? '' : ' duo'}">${mine ? `<button class="b wa" data-do="pollcard" data-v="${q}">${ic('wa')}${t('q_send')}</button><button class="b line" data-do="go" data-v="${q === 'two' ? 'b' : 'vnew'}" style="margin-top:10px">${t(q === 'two' ? 'arch_b' : 'v_own')}</button>` : `<button class="b line" data-do="go" data-v="">${t('see_price')}</button><button class="b line" data-do="pollcard" data-v="${q}">${t('q_send')}</button>`}</div>`;
  },
  async load(q0) { const q = Object.hasOwn(ASK, q0 || '') ? q0 : 'ground'; S.poll = { q, r: await api('/poll', { a: me(), q }) }; }
};

Object.assign(DO, {
  answer: (v, b) => busy(b, async () => { const q = b.dataset.id; S.poll = { q, r: await api('/poll', { a: me(), q, v }) }; keep({ won: 1 }); dispatchEvent(new Event('won')); draw(true); }),
  pollcard: v => { const r = S.poll && S.poll.q === v && S.poll.r; S.give = { kind: 'poll', o: { q: v, r: r && r.mine ? r : null } }; go('make/poll'); }
});
