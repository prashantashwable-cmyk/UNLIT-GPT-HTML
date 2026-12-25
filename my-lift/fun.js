/* fun.js: what people pass on because they want to know who is right: guess the bill, lift or AC, and the lift quiz with a score board for one group.
   Every answer of the quiz stands in the Act, in the rules of 28 October 2026 or is worked out by this app; where it stands is shown after each answer. */
import { CAPS, inr } from './engine.js';
import { $, t, bar, ic, img, esc, mem, keep, toast } from './ui.js';
import './words-tools.js';
import './words-team.js';
import { S, PAGES, DO, go, swap, gplus, strip, wait, busy, waB, watch, draw as again } from './state.js';
import { W, NAVY, GOLD, got, put, rr, grad, stand, shade, plate } from './canvas.js';
import { KIND, nums, row, card, chips, M } from './cards.js';
import { blue } from './builder.js';
import { month, units } from './power.js';
import { api, me } from './net.js';
import { link, send } from './share.js';

const rs = n => inr(Math.round(n)), times = n => n >= 10 ? String(Math.round(n)) : String(Math.round(n * 10) / 10), won = () => { keep({ won: 1 }); dispatchEvent(new Event('won')); };
/* the lift of a house, as the electricity page starts with it */
const home = o => ({ stops: o.stops, cap: o.cap, machine: 'gearless', rides: o.rides, light: 'auto', sleep: 0, meter: 'home', other: 200, flats: 1, alone: 0, phase: 0, own: 0 });
const mine = () => ({ stops: S.lift.stops, cap: S.lift.cap, rides: 30 }), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- guess the bill ----------
   The slider goes from ₹100 to ₹20,000, every step as many per cent as the one before, so small and large guesses are equally easy.
   It shows no amount until it was moved: a number of ours at the start would give the answer a push. */
const MIN = 100, MAX = 20000, round2 = n => { const p = 10 ** Math.max(1, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; }, money = p => round2(MIN * (MAX / MIN) ** (p / 100)), G = { p: 50, open: false, o: null, f: 0, set: false };
export const real = o => Math.round(month(home(o)).rs / 10) * 10;
/* how far a guess is off: within a fifth, within double, or how many times */
export const off = (g, r) => { const q = g / r; return q <= 1.2 && q >= 1 / 1.2 ? ['hit', 1] : q <= 2 && q >= .5 ? [q > 1 ? 'hi1' : 'lo1', 1] : q > 1 ? ['hi', q] : ['lo', 1 / q]; };
const readG = d => { const v = nums(d, [0, 99999], [2, 10], [0, CAPS.length - 1], [1, 600]); return v && { g: v[0], stops: v[1], cap: CAPS[v[2]], rides: v[3] }; }, writeG = o => [o.g || 0, o.stops, CAPS.indexOf(o.cap), o.rides].join('.');
const lead = o => t('eb_sum', { g: gplus(o.stops), c: o.cap, r: o.rides });
PAGES.guess = {
  html(d) {
    const a = readG(d || ''), key = d || ''; if (G.key !== key || !G.o) Object.assign(G, { key, o: a || mine(), f: a ? a.g : 0, p: 50, open: false, set: false }); const o = G.o, g = money(G.p), r = real(o), [v, n] = off(g, r), fr = G.f && Math.abs(Math.log(G.f / r)), my = Math.abs(Math.log(g / r));
    return `${strip()}<div class="mk">${bar(1)}<div class="pad" style="padding-bottom:4px"><div class="gu">${img('cab' + (o.cap > 6 ? 8 : o.cap), '', 'width="120"')}<div><h1 class="h1">${t('gu_q')}</h1><p class="lead">${lead(o)}</p></div></div>${G.f && !G.open ? `<p class="lead" style="margin-top:8px"><b>${t('gu_turn')}</b></p>` : ''}</div></div>
      <div class="pad">${G.open ? `<div class="card gua" role="status"><small>${t('gu_is')}</small><b id="gur">${rs(calm || G.seen ? r : 0)}</b><p>${t('eb_day', { a: rs(r / 30) })}. ${t('eb_tea', { n: Math.round(r / 300) })}.</p></div>
        <p class="${v === 'hi' || v === 'lo' ? 'note' : 'good'}">${img(v === 'hi' || v === 'lo' ? 't_party' : 't_ok')}<span><b>${t('gu_' + v, { n: times(n) })}</b><br>${t('gu_say')}: ${rs(g)}${fr ? `<br>${t('gu_fr', { a: rs(G.f) })} ${Math.abs(fr - my) < .02 ? '' : t(my < fr ? 'gu_win' : 'gu_lose')}` : ''}</span></p>
        <div class="col" style="margin-top:14px"><button class="b line" data-do="go" data-v="make/bill">${t('gu_mine')}</button><button class="b line" data-do="go" data-v="make/ac">${t('ac_t')}</button><button class="b line" data-do="guagain">${t('gu_again')}</button></div><p class="mut sm" style="margin-top:10px">${t('eb_how')}</p>`
        : `<div class="card"><label class="sl" style="border:0"><p><span>${t('gu_say')}</span><b id="gug" style="font-size:38px">${G.set ? rs(g) : '?'}</b></p><input type="range" id="gus" min="0" max="100" step="1" value="${G.p}" style="--p:${G.p}%" aria-label="${t('gu_say')}" aria-valuetext="${G.set ? rs(g) : '?'}"></label><p class="ends"><span>${rs(MIN)}</span><span>${rs(MAX)}</span></p></div><p class="mut" style="text-align:center">${t('gu_s')}</p>`}</div>
      <div class="dock">${G.open ? waB('guask', t('gu_ask')) : `<button class="b gold" id="gusee" data-do="gushow"${G.set ? '' : ' disabled'}>${t('gu_show')}</button>`}</div>`;
  },
  after() { if (G.open && !G.seen && !calm) { G.seen = true; const el = $('#gur'), r = real(G.o), t0 = performance.now(), f = now => { if (!el.isConnected) return; const p = Math.max(0, Math.min(1, (now - t0) / 1100)); el.textContent = rs(p < 1 ? Math.round(r * (1 - (1 - p) ** 3)) : r); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); } }
};
document.addEventListener('input', e => { if (e.target.id !== 'gus') return; G.p = +e.target.value; G.set = true; const s = $('#gusee'); if (s) s.disabled = false; e.target.style.setProperty('--p', G.p + '%'); e.target.setAttribute('aria-valuetext', rs(money(G.p))); const b = $('#gug'); if (b) b.textContent = rs(money(G.p)); });
/* a guess card and a score card exist only after somebody guessed or played */
const after = (k, page) => d => d || S.give && S.give.kind === k || M.kind === k && M.o && !M.got ? '' : page;
KIND.guess = {
  need: after('guess', 'guess'), def: () => ({ g: 5000, ...mine() }), read: readG, write: writeG, names: () => ['cab4', 'cab6', 'cab8', 't_spark', 'c_baba_w', 'c_aai_w'], call: () => t('gu_c'), text: o => t('gu_tx', { a: rs(o.g) }), form: () => '',
  draw(g, x, o) {
    const [v] = off(o.g || 1, real(o)), far = v === 'hi' || v === 'lo', h = x.tall ? 640 : 480; g.fillStyle = grad(g, 0, x.b, '#FFD98A', '#FFF0C9', '#FFFDF7'); g.fillRect(0, 0, W, x.H); let y = put(g, t('gu_q'), 52, x.t, { s: x.tall ? 100 : 84, w: 790, max: 976, lines: 3, lh: 1.12 }).y; y = put(g, lead(o), 52, y + 10, { s: 42, w: 640, max: 976, c: '#7A4A12' }).y;
    /* the guess in a bubble, father beside the lift */
    const by = y + 26; rr(g, 48, by, 740, 236, 46, '#fff', NAVY, 7); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(560, by + 230); g.lineTo(660, by + 230); g.lineTo(700, by + 306); g.closePath(); g.fill(); g.strokeStyle = NAVY; g.lineWidth = 7; g.beginPath(); g.moveTo(562, by + 236); g.lineTo(700, by + 306); g.lineTo(658, by + 236); g.stroke(); if (!o.g) put(g, '₹ ?', 418, by + 122, { s: 150, w: 830, max: 650, al: 'center', va: 'mid' }); else put(g, t('gu_i', { a: rs(o.g) }), 92, by + 78, { s: 84, w: 830, max: 650, va: 'mid', min: 40 }); if (o.g) put(g, t(far ? 'gu_far' : 'gu_ok'), 92, by + 172, { s: 56, w: 720, max: 650, va: 'mid', c: far ? '#C4341F' : '#13703A', min: 30 });
    shade(g, 250, x.b - 10, 460, 60); shade(g, 830, x.b - 10, 380, 60); stand(g, 'cab' + (o.cap > 6 ? 8 : o.cap), 250, x.b - 8, Math.min(h, x.b - by - 262)); stand(g, 'c_baba_w', 836, x.b + 10, Math.min(h * 1.04, x.b - by - 296)); stand(g, 't_spark', 480, x.b - 40, x.tall ? 220 : 150);
  }
};
Object.assign(DO, {
  gushow: () => { if (!G.set) return; G.open = true; G.seen = false; won(); again(false); }, guagain: () => { G.open = false; again(false); },
  guask: () => { S.give = { kind: 'guess', o: { ...G.o, g: money(G.p) } }; go('make/guess'); }
});

/* ---------- lift or AC? Units a month beside each other ---------- */
const AC_HOURS = 1600, GEYSER = 2;                                   // the star label of an AC counts 1,600 hours a year; a usual geyser takes 2 kW
export const versus = o => { const l = [['1', o.y / AC_HOURS * o.h * 30], ['2', units(home(o)).all], ['3', GEYSER * o.g / 60 * 30], ['4', o.f / 12]].map(([k, u]) => [k, Math.round(u)]); return l; };
const headAc = l => { const a = Math.max(1, l[0][1]), b = Math.max(1, l[1][1]), q = a / b; return q >= 1.15 ? t('ac_big', { n: times(q) }) : q <= 1 / 1.15 ? t('ac_big2', { n: times(1 / q) }) : t('ac_same'); };
KIND.ac = {
  def: () => ({ ...mine(), h: 8, y: 1040, g: 30, f: 250, ...(mem.ac || {}) }), read: d => { const v = nums(d, [2, 10], [0, CAPS.length - 1], [1, 600], [0, 24], [200, 5000], [0, 600], [0, 2000]); return v && { stops: v[0], cap: CAPS[v[1]], rides: v[2], h: v[3], y: v[4], g: v[5], f: v[6] }; }, write: o => [o.stops, CAPS.indexOf(o.cap), o.rides, o.h, o.y, o.g, o.f].join('.'),
  names: () => ['cab6', 't_spark'], call: () => t('ac_c'), text: o => t('ac_t') + ' ' + headAc(versus(o)) + '.', keep: o => keep({ ac: { h: o.h, y: o.y, g: o.g, f: o.f } }),
  set(o, k, v) { const n = parseInt(v, 10), L = { stops: [2, 10], rides: [1, 600], h: [0, 24], y: [200, 5000], g: [0, 600], f: [0, 2000] }[k]; if (k === 'cap') o.cap = +v; else if (L && Number.isFinite(n)) o[k] = Math.max(L[0], Math.min(L[1], n)); },
  form(o) {
    const num = (k, w) => `<div class="rowq"><span>${t(w)}</span><input class="nr" inputmode="numeric" maxlength="4" data-mk="${k}" value="${o[k]}" aria-label="${t(w)}"></div>`; return card(row('h', 'ac_h', o.h, 0, 24) + num('y', 'ac_y') + num('g', 'ac_g') + num('f', 'ac_f')) + card(`<h2>${t('ac_2')}</h2>` + row('stops', 'floors_l', o.stops, 2, 10) + `<p class="q" style="margin-top:12px">${t('who_rides')}</p>` + chips('cap', CAPS.map(c => [c, c]), o.cap).replace('three', 'five') + num('rides', 'eb_rides'));
  },
  more: () => `<p class="mut sm">${t('ac_how')}</p><button class="b line" data-do="go" data-v="guess" style="margin-top:10px">${t('i_guess')}</button>`,
  draw(g, x, o) {
    const l = versus(o), most = Math.max(...l.map(q => q[1]), 1), s = [...l].sort((a, b) => b[1] - a[1]); g.fillStyle = grad(g, 0, x.b, '#0F4C81', '#1B78B5', '#7CC6E8'); g.fillRect(0, 0, W, x.H); let y = put(g, t('ac_t'), 52, x.t, { s: x.tall ? 74 : 62, w: 720, max: 976, c: '#E3F3FF', lines: 2, lh: 1.12 }).y; y = put(g, headAc(l), 48, y + 6, { s: x.tall ? 112 : 94, w: 830, max: 984, c: GOLD, lines: 3, lh: 1.08 }).y + 22;
    const h = Math.min(x.tall ? 210 : 176, (x.b - 24 - y) / 4), col = { 1: '#4FC3F7', 2: '#FFC23D', 3: '#FF8A65', 4: '#B39DDB' };
    s.forEach(([k, u], i) => { const Y = y + i * h; rr(g, 40, Y + 6, 1000, h - 14, 26, 'rgba(255,255,255,.96)'); icon(g, k, 118, Y + h / 2, Math.min(112, h * .62)); put(g, t('ac_' + k), 196, Y + h * .3, { s: Math.min(48, h * .3), w: 780, max: 420, va: 'mid' }); put(g, t('ac_u', { n: u }), 1010, Y + h * .3, { s: Math.min(42, h * .27), w: 700, max: 390, al: 'right', va: 'mid', c: '#33475E' }); rr(g, 196, Y + h * .58, 814, h * .17, 14, '#E6EDF5'); rr(g, 196, Y + h * .58, Math.max(20, 814 * u / most), h * .17, 14, col[k]); });
  }
};
/* small signs, drawn: an AC, the lift, a geyser, a fridge */
function icon(g, k, x, y, s) {
  const u = s / 100; g.save(); g.translate(x, y); g.scale(u, u); if (k === '2') { g.restore(); return stand(g, 'cab6', x, y + s * .56, s * 1.12); }
  if (k === '1') { rr(g, -56, -34, 112, 46, 10, '#F4F8FC', NAVY, 6); g.fillStyle = NAVY; g.fillRect(-44, -4, 88, 6); g.strokeStyle = '#4FC3F7'; g.lineWidth = 7; g.lineCap = 'round'; for (const a of [-30, 0, 30]) { g.beginPath(); g.moveTo(a, 22); g.quadraticCurveTo(a - 9, 34, a, 46); g.stroke(); } }
  if (k === '3') { rr(g, -32, -48, 64, 82, 22, '#F4F8FC', NAVY, 6); g.fillStyle = '#FF8A65'; g.beginPath(); g.arc(0, 8, 9, 0, 7); g.fill(); g.strokeStyle = NAVY; g.lineWidth = 6; g.beginPath(); g.moveTo(-14, 36); g.lineTo(-14, 52); g.moveTo(14, 36); g.lineTo(14, 52); g.stroke(); }
  if (k === '4') { rr(g, -32, -54, 64, 106, 12, '#F4F8FC', NAVY, 6); g.fillStyle = NAVY; g.fillRect(-30, -18, 60, 5); g.fillRect(-20, -40, 6, 15); g.fillRect(-20, -4, 6, 24); } g.restore();
}

/* ---------- the quiz ----------
   ok = the right answer; at = where it stands: section of the Act, rule, form, or worked out here; ord = how the answers stand on the page, so that the right one is not always in the middle */
export const QUIZ = {
  site: [{ q: 'qs1', ok: 'b', at: ['rule', '5(1)'], ord: 'acb' }, { q: 'qs2', ok: 'b', at: ['rule', '5'] }, { q: 'qs3', ok: 'a', at: ['rule', '7(1)'] }, { q: 'qs4', ok: 'c', at: ['rule', '7(5)'] }, { q: 'qs5', ok: 'b', at: ['rule', '9(3)'], ord: 'bac' }, { q: 'qs6', ok: 'b', at: ['rule', '9(3)'], ord: 'acb' }, { q: 'qs7', ok: 'a', at: ['rule', '10(7)'] }],
  home: [{ q: 'qh7', ok: 'a', at: ['app', ''] }, { q: 'qh1', ok: 'b', at: ['rule', '10(13)'] }, { q: 'qh3', ok: 'b', at: ['form', 'ZI'], ord: 'acb' }, { q: 'qh5', ok: 'b', at: ['form', 'ZI'], ord: 'bac' }, { q: 'qh4', ok: 'b', at: ['form', 'ZI'], ord: 'acb' }, { q: 'qh6', ok: 'a', at: ['form', 'ZI'], ord: 'bac' }, { q: 'qh2', ok: 'b', at: ['form', 'ZI'], ord: 'bac' }]
};
const Q = { q: '', i: -1, pick: '', right: 0, end: false, fr: null, board: '', nick: '', name: '' }, len = q => QUIZ[q].length;
const readQ = d => { const m = /^([sh])\.(\d{1,2})$/.exec(d || ''), q = m && (m[1] === 's' ? 'site' : 'home'); return m && +m[2] <= len(q) ? { q, s: +m[2] } : null; };
const boardId = v => /^[a-z0-9]{4,16}$/.test(v || '') ? v : '';
const boards = () => (mem.boards || []).filter(b => boardId(b.id)), noteBoard = b => keep({ boards: [{ id: b.id, n: b.name, q: b.q }, ...boards().filter(a => a.id !== b.id)].slice(0, 8) });
const nickField = () => `<label class="f">${t('bo_nick')}<input type="text" id="qnick" maxlength="16" autocomplete="nickname" value="${esc(Q.nick || mem.nick || '')}"></label>`;
PAGES.quiz = {
  html(a, b) {
    const f = readQ(a), q = f ? f.q : a === 'site' ? 'site' : 'home', key = `${a}/${b}`; if (Q.key !== key) Object.assign(Q, { key, q, i: -1, pick: '', right: 0, end: false, fr: f ? f.s : null, board: boardId(b) }); const n = len(q), site = q === 'site', head = s => `${strip()}<div class="${site ? 'bluehead' : 'mk'}">${bar(1)}${s}</div>`;
    if (Q.end) return ending(q, n, head);
    if (Q.i < 0) return `${head(`<div class="pad quz">${img(site ? 't_medal' : 't_star', '', 'width="120"')}<h1 class="h1">${t('qz_' + q)}</h1><p class="lead">${t('qz_s', { n })}</p>${Q.fr === null ? '' : `<p class="lead"><b>${t('qz_fr', { a: Q.fr, b: n })}</b> ${t('qz_new')}</p>`}</div>`)}<div class="pad"><button class="b gold" data-do="qgo">${t('qz_go')}</button><button class="card rowb" data-do="go" data-v="quiz/${site ? 'home' : 'site'}" style="margin-top:16px">${img(site ? 't_star' : 't_medal', '', 'width="52"')}<span><b>${t('qz_' + (site ? 'home' : 'site'))}</b></span>${ic('next')}</button>${boards().length ? `<p class="q" style="margin-top:14px">${t('bo_mine')}</p>${boards().map(b => `<button class="card rowb" data-do="go" data-v="board/${b.id}">${img('t_chart', '', 'width="46"')}<span><b>${esc(b.n)}</b></span>${ic('next')}</button>`).join('')}` : ''}</div>`;
    const c = QUIZ[q][Q.i], p = Q.pick; return `${head(`<div class="pad"><p class="lead">${t('qz_no', { a: Q.i + 1, b: n })}</p><div class="qdots">${QUIZ[q].map((_, i) => `<i class="${i < Q.i || i === Q.i && p ? 'on' : i === Q.i ? 'at' : ''}"></i>`).join('')}</div><h1 class="h1" id="qq" tabindex="-1">${t(c.q)}</h1></div>`)}<div class="pad">${[...(c.ord || 'abc')].map(k => `<button class="ans${p ? k === c.ok ? ' yes' : k === p ? ' no' : ' dim' : ''}" data-do="qpick" data-v="${k}"${p ? ' disabled' : ''}><span>${t(c.q + k)}</span>${p && (k === c.ok || k === p) ? ic(k === c.ok ? 'tick' : 'cross') : ''}</button>`).join('')}
      ${p ? `<div class="${p === c.ok ? 'good' : 'note'}" role="status">${img(p === c.ok ? 't_ok' : 't_help')}<span><b>${t(p === c.ok ? 'qz_yes' : 'qz_not')}</b> ${t(c.q + 'x')}<small class="mut" style="display:block;margin-top:5px">${t('qz_' + c.at[0], { n: c.at[1] })}</small></span></div>` : ''}</div>${p ? `<div class="dock"><button class="b gold" data-do="qnext">${t(Q.i + 1 < n ? 'qz_next' : 'qz_end')}</button></div>` : ''}`;
  },
  leave() { if (Q.end) Q.key = ''; }
};
/* the result: who sent it, the card, and a board for the group */
function ending(q, n, head) {
  const s = Q.right, site = q === 'site'; return `${head(`<div class="pad quz">${img(s === n ? 't_medal' : 't_star', '', 'width="104"')}<p class="big">${t('qz_r', { a: s, b: n })}</p><p class="lead">${t(s === n ? 'qz_top' : s >= n / 2 ? 'qz_mid' : 'qz_low')}</p>${Q.fr === null ? '' : `<p class="lead">${t('qz_fr', { a: Q.fr, b: n })}</p>`}</div>`)}
    <div class="pad">${Q.board ? `<div class="card">${nickField()}<button class="b gold" data-do="bin" style="margin-top:12px">${t('bo_in')}</button><p class="mut sm" style="margin-top:8px">${t('bo_first')}</p></div>` : `<div class="card"><h2>${t('bo_mk')}</h2><p class="mut" style="margin:-4px 0 6px">${t('bo_mks')}</p><label class="f">${t('bo_name')}<input type="text" id="qname" maxlength="40" autocomplete="off" value="${esc(Q.name)}"></label>${nickField()}<button class="b pale" data-do="bmake" style="margin-top:12px">${t('bo_b')}</button><p class="mut sm" style="margin-top:8px">${t('bo_first')}</p></div>`}
      <button class="b line" data-do="go" data-v="${site ? 'make/job' : 'guess'}">${t(site ? 'jo_t' : 'i_guess')}</button><button class="b line" data-do="qagain" style="margin-top:10px">${t('qz_again')}</button><button class="b line" data-do="go" data-v="quiz/${site ? 'home' : 'site'}" style="margin-top:10px">${t('qz_other', { q: t('qz_' + (site ? 'home' : 'site')) })}</button></div><div class="dock">${waB('qsend', t('qz_ask'))}</div>`;
}
document.addEventListener('input', e => { if (e.target.id === 'qnick') Q.nick = e.target.value; if (e.target.id === 'qname') Q.name = e.target.value; });
KIND.quiz = {
  need: after('quiz', 'quiz/site'), def: () => ({ q: 'site', s: 5 }), read: readQ, write: o => (o.q === 'site' ? 's.' : 'h.') + o.s, names: o => o.q === 'site' ? ['t_medal', 'cab8', 'p_qc', 'p_tech'] : ['t_star', 'cab6', 'w_aai', 'w_baba', 'w_aaji', 'w_ajoba', 'w_me', 'c_me_w'], call: () => t('qz_c'), text: o => t('qz_tx', { q: t('qz_' + o.q), a: o.s, b: len(o.q) }), form: () => '',
  draw(g, x, o) {
    const site = o.q === 'site', n = len(o.q), c = site ? '#fff' : NAVY; if (site) blue(g, x); else { g.fillStyle = grad(g, 0, x.b, '#58B2F1', '#A6D9FB', '#FFEFD6'); g.fillRect(0, 0, W, x.H); } let y = put(g, t('qz_' + o.q), 52, x.t, { s: x.tall ? 92 : 80, w: 790, max: 976, c, lines: 2, lh: 1.1 }).y; y = put(g, t('qz_i'), 52, y + 14, { s: 52, w: 660, max: 976, c: site ? '#C9DAF0' : '#24405F' }).y; y = put(g, t('qz_r', { a: o.s, b: n }), 48, y + 16, { s: x.tall ? 230 : 196, w: 850, max: 984, c: site ? GOLD : '#C4341F', lh: 1.08 }).y + 12;
    const d = 984 / n; for (let i = 0; i < n; i++) { rr(g, 48 + i * d, y, d - 14, 34, 17, i < o.s ? site ? GOLD : '#1D9A6C' : site ? 'rgba(255,255,255,.2)' : 'rgba(10,33,66,.18)'); } y += 60; y = put(g, t('qz_new'), 52, y, { s: 72, w: 780, max: 976, c, lines: 2, lh: 1.1 }).y;
    const h = Math.min(x.tall ? 560 : 400, x.b - y - 10); if (site) { shade(g, 540, x.b - 6, 980, 70, .4); stand(g, 'p_qc', 250, x.b + 6, h); stand(g, 'cab8', 560, x.b - 4, h * .96); stand(g, 'p_tech', 860, x.b + 6, h); } else { stand(g, 'cab6', 200, x.b - 4, h); const q = Math.min(170, h * .5); ['w_aai', 'w_baba', 'w_aaji', 'w_ajoba', 'w_me'].forEach((w, i) => g.drawImage(got[w], 370 + i * 134, x.b - q * .92, q * .92, q * .92)); }
  }
};
Object.assign(DO, {
  qgo: () => { Q.i = 0; Q.pick = ''; Q.right = 0; again(false); }, qagain: () => { Object.assign(Q, { i: 0, pick: '', right: 0, end: false }); again(false); },
  qpick: v => { if (Q.pick) return; Q.pick = v; if (v === QUIZ[Q.q][Q.i].ok) Q.right++; again(true); $('[data-do=qnext]')?.focus({ preventScroll: true }); $('.good[role=status],.note[role=status]')?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); },
  qnext: () => { if (Q.i + 1 < len(Q.q)) { Q.i++; Q.pick = ''; } else { Q.end = true; won(); keep({ quiz: { ...(mem.quiz || {}), [Q.q]: Q.right } }); } again(false); $('#qq')?.focus({ preventScroll: true }); },
  qsend: () => { S.give = { kind: 'quiz', o: { q: Q.q, s: Q.right } }; go('make/quiz'); },
  bmake: (v, b) => busy(b, async () => { const name = Q.name.trim(), n = (Q.nick || mem.nick || '').trim(); if (!name || !n) return toast(t('bo_need')); const d = await api('/board', { a: me(), q: Q.q, name, n, s: Q.right }); keep({ nick: n }); noteBoard(d); R.d = d; go('board/' + d.id); }),
  bin: (v, b) => busy(b, async () => { const n = (Q.nick || mem.nick || '').trim(); if (!n) return toast(t('bo_need1')); const d = await api(`/board/${Q.board}/in`, { a: me(), n, s: Q.right }); keep({ nick: n }); noteBoard(d); R.d = d; go('board/' + d.id); })
});

/* ---------- the score board of one group ---------- */
const R = { d: null, stop: null };
const list = d => d.rows.map((r, i) => { const place = d.rows.findIndex(q => q.s === r.s) + 1; return `<li class="${r.me ? 'me' : ''}"><i class="p${Math.min(place, 4)}">${place}</i><span>${esc(r.n)}${r.me ? ` <small>(${t('bo_you')})</small>` : ''}</span><b>${r.s}<small>/${d.max}</small></b></li>`; }).join('');
PAGES.board = {
  html(id) {
    const d = R.d; if (!d || d.id !== id) return wait(); const my = d.rows.some(r => r.me);
    return `${strip()}<div class="bluehead">${bar(1)}<div class="bh"><div><p>${t('qz_' + d.q)}</p><h1>${esc(d.name)}</h1></div>${img('t_medal', '', 'width="92"')}</div></div><div class="pad"><p class="q" id="bcount">${t('bo_n', { n: d.rows.length })}</p><ol class="rank card" id="rank">${list(d) || `<li><span>${t('bo_n1')}</span></li>`}</ol>${my ? '' : `<button class="b gold" data-do="go" data-v="quiz/${d.q}/${d.id}">${t('bo_play')}</button>`}<p class="mut sm" style="margin-top:12px">${t('bo_first')}</p>${my ? `<button class="b line" data-do="bout" style="margin-top:10px">${t('bo_out')}</button>` : ''}<button class="b line" data-do="go" data-v="pass" style="margin-top:10px">${t('wo_t')}</button></div><div class="dock">${waB('bsend', t('bo_send'))}</div>`;
  },
  async load(id) { if (!boardId(id)) throw Object.assign(new Error('id'), { code: 'none' }); try { R.d = await api('/board/' + id, { a: me() }); } catch (e) { if (e.code === 'none') keep({ boards: boards().filter(b => b.id !== id) }); throw e; } },
  after(id) { R.stop && R.stop(); R.stop = null; if (R.d && R.d.id === id) R.stop = watch(async () => { const d = await api('/board/' + id, { a: me() }, 9000); if (!R.d || R.d.id !== id || JSON.stringify(d.rows) === JSON.stringify(R.d.rows)) return; R.d = d; const l = $('#rank'); if (l) { l.innerHTML = list(d); $('#bcount').textContent = t('bo_n', { n: d.rows.length }); } }); },
  leave() { R.stop && R.stop(); R.stop = null; }
};
Object.assign(DO, {
  bsend: (v, b) => busy(b, () => send('board', t('bo_tx', { g: R.d.name, n: R.d.max }), link('board', R.d.id))),
  bout: (v, b) => busy(b, async () => { R.d = await api(`/board/${R.d.id}/out`, { a: me() }); toast(t('bo_gone')); again(true); })
});
