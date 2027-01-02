/* live.js: the pages that a link from somebody else opens: a lift that is being built, a finished lift, a neighbour's lift. And two pages of our own: all ideas, and who we are. */
import { inr } from './engine.js';
import { $, esc, t, img, bar, brand, ic, mem, keep, dayOf, ROOT, CO } from './ui.js';
import { S, B, PAGES, DO, go, asking, gplus, strip, wait, busy, waB, draw, watch, IDEA, tile } from './state.js';
import { api } from './net.js';
import { link, send } from './share.js';
import { tower, rideTower, STEPS, dm } from './tower.js';
import { FEST, festNow } from './fest.js';
import { cabins } from './cabin.js';

/* ---------- a lift that is being built, step by step; several codes = all lifts of a builder ---------- */
const codes = d => String(d || '').split('.').filter(s => /^[a-z0-9]{6,16}$/.test(s)).slice(0, 12), FO = { all: {}, stop: null, at: '' };
const none = () => Object.assign(new Error('none'), { code: 'none' });
async function fetchAll(ids) { const r = await Promise.all(ids.map(c => api('/follow/' + c).then(x => [c, x], e => { if (e.code === 'none') return [c, null]; throw e; }))); if (!r.some(q => q[1])) throw none(); return Object.fromEntries(r); }
const wordOf = f => f.s === 'done' ? t('fo_done') : f.floor < 0 ? t('end_t') : t('st_' + STEPS[Math.min(9, f.floor)][0]);
const one = (c, f) => `<div class="now">${strip()}${bar(1)}<div class="nowt"><div><p class="who">${gplus(f.stops)}</p><h1>${f.s === 'done' ? t('fo_done') : f.floor < 0 ? t('end_t') : t('fo_t')}</h1><p>${f.s === 'done' || f.floor < 0 ? '' : t('step_n', { a: Math.min(10, f.floor + 1) }) + ': ' + wordOf(f)}</p></div>${img(f.s === 'done' ? 't_key' : f.floor < 0 ? 't_stop' : STEPS[Math.min(9, f.floor)][1], '', 'width="104"')}</div></div>
  <div class="pad" style="padding-right:4px">${tower(c, f.floors, f.floor < 0 ? 0 : f.floor)}</div><div class="pad" style="padding-top:0"><div class="col"><button class="b line" data-do="floorcard" data-v="${c}">${t(f.s === 'done' ? 'fo_key' : 'fo_mine')}</button>${f.plate ? `<button class="b line" data-do="go" data-v="x/${f.plate}">${t('pl_t')}</button>` : ''}</div><p class="mut sm" style="text-align:center;margin-top:10px">${t('fo_upd')}</p></div>`;
const many = (ids, all) => `${strip()}<div class="mk">${bar(1)}<div class="pad" style="padding-bottom:4px"><h1 class="h1">${t('tx_album')}</h1><p class="lead">${t('fo_upd')}</p></div></div><div class="pad">${ids.map(c => { const f = all[c]; if (!f) return ''; const n = f.s === 'done' ? 10 : Math.max(0, f.floor); return `<button class="card lif" data-do="go" data-v="t/${c}">${img(f.s === 'done' ? 't_key' : STEPS[Math.min(9, n)][1], '', 'width="60"')}<span><b>${gplus(f.stops)}</b><small>${wordOf(f)}</small><i class="meter"><i style="width:${n * 10}%"></i></i></span>${ic('next')}</button>`; }).join('')}</div>`;
PAGES.t = {
  html(d) { const ids = codes(d); if (!ids.length || FO.at !== d) return wait(); return `${ids.length > 1 ? many(ids, FO.all) : one(ids[0], FO.all[ids[0]])}<div class="dock duo">${waB('sendfollow', t('send'), ` data-v="${ids.join('.')}"`)}<button class="b gold" data-do="go" data-v="">${t('see_price')}</button></div>`; },
  async load(d) { const ids = codes(d); if (!ids.length) throw none(); FO.all = await fetchAll(ids); FO.at = d; },
  after(d) { rideTower(); FO.stop && FO.stop(); FO.stop = null; if (FO.at === d) FO.stop = watch(async () => { const all = await fetchAll(codes(d)); if (JSON.stringify(Object.values(all).map(f => f && f.s)) !== JSON.stringify(Object.values(FO.all).map(f => f && f.s))) { FO.all = all; draw(true); } }, 15000); },
  leave() { FO.stop && FO.stop(); FO.stop = null; }
};

/* ---------- the plate in a finished lift ---------- */
PAGES.x = {
  html(c) {
    const p = S.plate; if (!p || p.c !== c) return wait();
    return `${strip()}<div class="hero"><button class="ic back" data-do="back" aria-label="${t('back')}">${ic('back')}</button><button class="brand in onpic" data-do="home">${brand()}</button><button class="ic turn" data-do="speak" aria-label="${t('speak')}">${ic('speak')}</button><canvas data-cab="${esc(p.cabin)}" width="1000" height="640" aria-hidden="true" style="width:100%;height:auto;display:block"></canvas></div><div class="pad over"><div class="card"><h1 class="h1" style="margin:0">${t('pl_t')}</h1><p class="chips" style="margin-top:8px"><span class="chip">${gplus(p.stops)}</span><span class="chip">${t('ppl', { n: p.cap })}</span><span class="chip">${t('pl_since', { d: dm(p.t) + ' ' + dayOf(p.t).slice(0, 4) })}</span></p></div>
      <div class="card"><ul class="safe">${[['t_spark', 'pl_1'], ['t_bell', 'pl_2'], ['t_warn', 'pl_3']].map(([i, w]) => `<li>${img(i)}<span>${t(w)}</span></li>`).join('')}</ul></div>
      <div class="card rowb">${img('t_medal', '', 'width="58"')}<span><b>${esc(p.firm)}</b><small>${esc(p.lic)}</small></span></div><button class="b line" data-do="go" data-v="make/stairs">${t('i_stairs')}</button></div><div class="dock"><button class="b gold" data-do="go" data-v="">${t('see_price')}</button></div>`;
  },
  async load(c) { if (!/^[a-z0-9]{6,16}$/.test(c || '')) throw none(); S.plate = { c, ...await api('/lift/' + c) }; }, after() { if (S.plate) cabins(document, S.plate); }
};

/* ---------- a neighbour gets a lift ---------- */
PAGES.n = {
  html(c) { const q = S.near; if (!q || q.c !== c) return wait(); return `${strip()}<div class="mk">${bar(1)}<div class="pad" style="text-align:center;padding-top:26px"><div class="cardpic" style="margin-bottom:16px;aspect-ratio:1080/1150"><canvas id="ncv" width="1080" height="1150" role="img" aria-label="${t('nr_t')}"></canvas></div><p class="lead">${t('nr_s', { p: q.pct })}</p></div></div><div class="dock"><button class="b gold" data-do="go" data-v="">${t('see_price')}</button></div>`; },
  async load(c) { if (!/^[a-z0-9]{6,16}$/.test(c || '')) throw none(); const q = await api('/near/' + c); if (!q.ok) throw none(); S.near = { c, pct: Math.floor(q.pct) }; keep({ near: c }); },
  async after() { const cv = $('#ncv'); if (!cv) return; const { KIND } = await import('./cards.js'), { ready } = await import('./canvas.js'), o = { c: '', p: S.near.pct }; await ready(KIND.near.names(o), '₹0A'); KIND.near.draw(cv.getContext('2d'), { tall: false, H: 1150, t: 48, b: 1150 }, o); }
};

/* ---------- everything that can be made and sent ---------- */
PAGES.all = {
  html() {
    const f = festNow(dayOf(Date.now())), best = S.shop && S.shop.best || Object.keys(IDEA), list = [...best, ...Object.keys(IDEA)].filter((k, i, a) => Object.hasOwn(IDEA, k) && a.indexOf(k) === i);
    return `${strip()}<div class="mk">${bar(1)}<div class="pad" style="padding-bottom:4px"><h1 class="h1">${t('mk_t')}</h1></div></div><div class="pad grid2">${f ? tile(['make/fest/' + f.k, 'fest_' + f.k, t('mk_new')]) : ''}${list.map(k => tile([IDEA[k], k, t('i_' + k)])).join('')}</div><div class="pad" style="padding-top:0"><button class="card rowb" data-do="go" data-v="pass">${img('t_team', '', 'width="58"')}<span><b>${t('pass_b')}</b></span>${ic('next')}</button><button class="card rowb" data-do="go" data-v="b">${img('t_plan', '', 'width="58"')}<span><b>${t('arch_b')}</b></span>${ic('next')}</button></div>`;
  }
};

/* ---------- who we are, refunds, complaints, data ---------- */
PAGES.about = {
  help: () => asking() ? 'about_ask' : 'about',
  html() {
    const s = B() && S.shop; if (!s || !PAGES.about.ok) return wait(); const c = s.seller && s.seller.care ? ', ' + s.seller.care : '', pt = (h, p, i) => `<div class="card abt">${img(i, '', 'width="56"')}<h2>${t(h)}</h2><p>${p}</p></div>`;
    const a = s.ask, who = s.firm.name ? t('ab_1p', { s: s.seller.name, f: s.firm.name, l: s.firm.lic }) : t('ab_1a', { s: s.seller.name });
    return `${strip()}<div class="mk">${bar(1)}<div class="pad" style="padding-bottom:4px"><h1 class="h1">${t('ab_t')}</h1></div></div><div class="pad"><div class="card cohd"><img src="${ROOT}icon.svg" alt="" width="92" height="92"><h2>${CO}</h2><p>AIEC. ${t('co_in')}</p></div>${a ? `<div style="margin-bottom:14px">${PAGES.about.reach(a, t('aq_waq'))}</div>` : ''}${pt('ab_1', who, 't_medal')}${a ? pt('ab_2h', t('ab_2a'), 't_coins') + pt('ab_3', t('ab_3a', { p: a.tel.slice(0, 5) + ' ' + a.tel.slice(5), c }), 't_help') + pt('ab_4', t('ab_4a'), 't_lock') : pt('ab_2', t('ab_2p', { p: s.book.leave }), 't_coins') + pt('ab_3', t('ab_3p', { c }), 't_help') + pt('ab_4', t('ab_4p') + (s.practice ? ' ' + t('ab_4x') : ''), 't_lock')}${PAGES.about.pic()}</div>`;
  },
  async load() { await import('./words-order.js'); PAGES.about.reach = (await import('./ask.js')).reach; PAGES.about.pic = (await import('./selfie.js')).myPic; PAGES.about.ok = true; }
};
Object.assign(DO, {
  sendfollow: (v, b) => busy(b, () => send(v.includes('.') ? 'album' : 'follow', t(v.includes('.') ? 'tx_album' : 'tx_follow'), link(v.includes('.') ? 'album' : 'follow', v))),
  floorcard: c => { const f = FO.all[c]; if (!f) return; S.give = f.s === 'done' ? { kind: 'done', o: { c, stops: f.stops } } : { kind: 'floor', o: { c, at: f.floor, stops: f.stops, my: Math.max(1, f.stops - 1) } }; go(f.s === 'done' ? 'make/done' : 'make/floor'); }
});
