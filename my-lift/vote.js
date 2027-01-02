/* vote.js: the pages where several people decide together: the society's vote, the family's cabin, the question for everybody.
   Nobody signs in. A flat answers by its window, and only windows that say yes get light: who has a question or says no is only counted, never shown. */
import './words-fam.js';
import { CABINS, MINSTOPS, MAXSTOPS, flatsOf, flatNames, price, shares, cleanLift, LIFT, inr } from './engine.js';
import { $, $$, esc, t, L, img, bar, ic, mem, keep, lang, stepper, toast, day, dayOf, ROOT } from './ui.js';
import { S, PAGES, DO, B, go, swap, gplus, strip, wait, save, busy, waB, draw, watch, bookW } from './state.js';
import { api, me } from './net.js';
import { link, send } from './share.js';
import { bellButton, seen } from './bell.js';
import { cabins as drawCabins } from './cabin.js';

const V = { flat: '', clear: '', stop: null, name: '' };
const face = f => 'y' + ([...f].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) % 5 + 1), myOf = p => Object.fromEntries((p.my || []).map(q => [q.f, q.v]));
const pane = (p, f, on, my) => 'f_' + (on.has(f) ? face(f) : my[f] === 'ask' ? 'ask' : my[f] === 'no' ? 'no' : 'dark');
/* the house from the front: one window for each flat */
function front(p, press = 'flat') {
  const on = new Set(p.lit || []), my = myOf(p), l = p.lift;
  return `<div class="roofb"></div><div class="front${l.per > 6 ? ' many' : ''}" style="--c:${l.per}">${flatNames(l).map(r => `<div class="fr">${r.map(f => `<button class="flat${on.has(f) ? ' on' : ''}${my[f] ? ' me' : ''}${V.flat === f ? ' sel' : ''}" data-do="${press}" data-v="${f}" aria-label="${t('v_flat', { n: f })}">${img(pane(p, f, on, my))}<span>${f}</span></button>`).join('')}</div>`).join('')}${l.gf ? '' : '<div class="gate"><i></i><b></b><i></i></div>'}</div>`;
}
const share = p => { const n = flatsOf(p.lift), pr = price(p.book, p.lift); return { n, total: pr.total, ...shares(pr.total, n, p.lift.free) , flats: n }; };

/* ---------- the person who starts it ---------- */
function toSoc() { if (S.lift.for === 'soc') return; Object.assign(S.lift, { for: 'soc', shaft: 'no', bld: 'old', stops: Math.max(3, S.lift.stops) }); if (S.lift.free >= flatsOf(S.lift)) S.lift.free = 0; save(); }
PAGES.vnew = {
  html() {
    if (!B()) return wait(); toSoc(); const l = S.lift, p = { lift: l, book: B() }, s = share(p);
    return `${strip()}<div class="soc">${bar(1)}<div class="pad" style="padding:6px 16px 0"><h1 class="h1">${t('v_q')}</h1><p class="lead">${t('v_mk_s', { n: s.flats })}</p></div>${front(p, 'none')}</div>
      <div class="pad"><div class="card"><label class="f" style="margin:0 0 12px">${t('v_name')}<input id="vname" maxlength="60" value="${esc(V.name || mem.soc || '')}" autocomplete="organization"></label>
          <div class="rowq"><span>${t('fl_up')}</span>${stepper('stops', l.stops - 1, MINSTOPS - 1, MAXSTOPS - 1)}</div><div class="rowq"><span>${t('per_floor')}</span>${stepper('per', l.per, 1, 12)}</div><button class="deal" data-do="gf" aria-pressed="${l.gf}" style="padding:10px 0 0"><span>${t('gf')}</span><i class="tg"></i></button></div>
        <div class="card sum" style="margin-top:0"><div><small>${t('v_share')}</small><b>${inr(s.each)}</b><small>${t('v_equal', { a: L(s.total), n: s.n })}</small></div>${img('t_coins', '', 'width="74" height="74"')}</div></div>
      <div class="dock"><button class="b gold" data-do="mkvote">${t('v_make')}</button></div>`;
  }
};
document.addEventListener('input', e => { if (e.target.id === 'vname') V.name = e.target.value; });

/* ---------- the vote ---------- */
const tally = p => { const n = flatsOf(p.lift), need = Math.floor(n / 2) + 1 - p.yes, left = n - p.yes - p.ask - p.no; return `<p class="q" style="font-size:19px;margin-bottom:6px">${t('v_cnt', { y: p.yes, n })}</p><div class="meter" role="img" aria-label="${p.yes}/${n}"><i style="width:${p.yes / n * 100}%"></i><i style="width:${(p.ask + p.no) / n * 100}%"></i></div><p class="mut sm" style="margin-top:8px">${[left <= 0 ? t('v_all') : need > 0 ? t('v_need', { n: need }) : t('v_half'), p.ask ? t('v_askn', { n: p.ask }) : '', p.no ? t('v_non', { n: p.no }) : ''].filter(Boolean).join(' · ')}</p>`; };
const left = p => flatsOf(p.lift) - p.yes - p.ask - p.no;
const askBar = p => V.clear ? `<p class="q" style="justify-content:center">${t('v_clear', { n: V.clear })}</p><div class="duo"><button class="b line" data-do="noclear">${t('back')}</button><button class="b red" data-do="clearflat">${t('v_clear2')}</button></div>`
  : V.flat ? `<p class="q" style="justify-content:center;font-size:18px">${t('v_flat', { n: V.flat })}</p><div class="votes">${[['yes', 't_ok', 'gold'], ['ask', 't_help', 'line'], ['no', 't_no', 'line']].map(([v, i, c]) => `<button class="b ${c}" data-do="vote" data-v="${v}">${img(i)}${t('v_' + v)}</button>`).join('')}</div>`
  : left(p) > 0 && (p.voted || p.sender) ? waB('sendvote', p.yes + p.ask + p.no ? t('v_left', { n: left(p) }) : t('v_send'))
  : p.voted ? waB('sendvote', t('v_send')) : `<p class="b gold" role="status">${ic('up')}${t('v_first')}</p>`;
PAGES.v = {
  html(id) {
    const p = S.plan; if (!p || p.id !== id) return wait(); const s = share(p), mine = p.my || [], many = p.lift.per > 6 || s.flats > 40, half = p.yes * 2 > s.flats;
    return `${strip()}<div class="soc">${bar(1)}<div class="pad" style="padding:6px 16px 0">${p.name ? `<p class="lead" style="margin:0;font-weight:700">${esc(p.name)}</p>` : ''}<h1 class="h1">${t('v_q')}</h1></div>${front(p)}</div>
      <div class="pad">${mine.length ? `<p class="good" style="margin-bottom:14px">${img('t_ok')}<span>${t(mine.some(q => q.v === 'yes') ? 'v_thanks' : 'v_noted')} ${t('v_flat', { n: mine.map(q => q.f).join(', ') })}</span></p>` : ''}<div class="card" id="tally">${tally(p)}</div>
        ${many && !V.flat ? `<label class="f" style="margin:0 0 14px">${t('v_mine')}<select id="pickflat"><option value=""></option>${flatNames(p.lift).flat().map(f => `<option>${f}</option>`).join('')}</select></label>` : ''}
        <div class="card sum" style="margin-top:0"><div><small>${t('v_share')}</small><b>${inr(s.each)}</b><small>${t('v_equal', { a: L(s.total), n: s.n })}</small></div>${img('t_coins', '', 'width="74" height="74"')}</div>
        <div class="col">${half ? `<button class="b gold" data-do="planbook">${bookW()}</button>` : ''}<button class="b line" data-do="planlift">${t('v_price')}</button>${p.voted || p.sender ? `${bellButton('p', p.id, '', t('v_alert'))}<button class="b line" data-do="go" data-v="make/notice">${t('v_notice')}</button>` : ''}${p.voted && !p.sender ? `<button class="b pale" data-do="go" data-v="vnew">${t('v_own')}</button>` : ''}</div>
        <p class="mut sm" style="text-align:center;margin-top:12px">${t('v_until', { d: when(p.until) })}</p></div><div class="dock" id="vdock" aria-live="polite">${askBar(p)}</div>`;
  },
  async load(id) {
    if (!/^[a-z0-9]{4,16}$/.test(id || '')) throw Object.assign(new Error('id'), { code: 'none' });
    try { take(await api('/plan/' + id, { a: me() })); } catch (e) { if (e.code === 'none') keep({ plans: (mem.plans || []).filter(q => q.id !== id) }); throw e; }
  },
  after(id) { V.stop && V.stop(); V.stop = null; if (S.plan && S.plan.id === id) V.stop = watch(async () => { const q = await api('/plan/' + id, { a: me() }, 9000); if (S.plan && S.plan.id === id) fresh(q); }); },
  leave() { V.stop && V.stop(); V.stop = null; V.flat = V.clear = ''; }
};
const when = ms => { const d = day(dayOf(ms)); return `${d.n} ${d.m}`; };
function take(p) { S.plan = p; seen.p = p.yes + p.ask + p.no; if (p.sender || p.voted) keep({ plans: [{ id: p.id, name: p.name }, ...(mem.plans || []).filter(q => q.id !== p.id)].slice(0, 6) }); }
/* from the first page, in one tap: the vote is made (or the one of today for the same building is taken again) and goes to the group. A phone that wants its own tap for the sending finds the button on the page of the vote */
PAGES.v.group = async () => {
  toSoc(); const l = cleanLift({ ...LIFT, ...S.lift }), key = JSON.stringify(l); let id = mem.vote && mem.vote.key === key && mem.vote.day === dayOf(Date.now()) ? mem.vote.id : ''; if (id) try { take(await api('/plan/' + id, { a: me() })); } catch (e) { if (e.code !== 'none') throw e; id = ''; }
  if (!id) { const p = await api('/plan', { lift: l, name: (mem.soc || '').trim(), lang, a: me() }); take(p); id = p.id; keep({ vote: { key, id, day: dayOf(Date.now()) } }); }
  const s = share(S.plan); if (!navigator.userActivation || navigator.userActivation.isActive) await send('vote', (S.plan.name ? S.plan.name + ': ' : '') + t('m_grp', { g: gplus(l.stops), n: s.flats, e: inr(s.each) }), link('vote', id)); go('v/' + id);
};
/* new answers of the neighbours: only the windows that changed are touched, so nothing jumps under the finger */
function fresh(p) {
  const was = new Set(S.plan.lit), n0 = S.plan.yes + S.plan.ask + S.plan.no; take(p); const on = new Set(p.lit), my = myOf(p), el = $('#tally'); if (!el) return; if (n0 === p.yes + p.ask + p.no && p.lit.every(f => was.has(f))) return;
  for (const b of $$('.front .flat')) { const f = b.dataset.v, lit = on.has(f); if (lit !== was.has(f)) { b.classList.toggle('on', lit); b.classList.toggle('pop', lit); $('img', b).src = `${ROOT}img/${pane(p, f, on, my)}.webp`; } } el.innerHTML = tally(p); if (!V.flat && !V.clear) $('#vdock').innerHTML = askBar(p);
}
function pickFlat(f) {
  const p = S.plan, my = myOf(p); V.clear = V.flat = ''; if (p.sender && p.lit.includes(f) && !my[f]) V.clear = f; else V.flat = f;
  $$('.front .flat').forEach(b => b.classList.toggle('sel', b.dataset.v === f)); const d = $('#vdock'); d.innerHTML = askBar(p); if (p.lit.includes(f) && !my[f] && !p.sender) { V.flat = ''; toast(t('e_taken')); d.innerHTML = askBar(p); $$('.front .sel').forEach(b => b.classList.remove('sel')); }
}
document.addEventListener('change', e => { if (e.target.id === 'pickflat' && e.target.value) pickFlat(e.target.value); });

/* ---------- the family picks the cabin ---------- */
const HOME = ['aai', 'baba', 'aaji', 'ajoba', 'sib'], who = w => 'w_' + (w === 'sib' ? 'me' : w), FM = { stop: null };
const famLead = m => { const c = CABINS.map(k => [k, m.votes.filter(v => v.v === k).length]).sort((a, b) => b[1] - a[1]); return c[0][1] && c[0][1] > c[1][1] ? c[0][0] : ''; };
const cabins = (m, press) => { const base = price(m.book, { ...m.lift, cabin: 'good' }).total; return CABINS.map(c => { const d = price(m.book, { ...m.lift, cabin: c }).total - base; return `<button class="famc${m.mine && m.mine.v === c ? ' me' : ''}" data-do="${press}" data-v="${c}"><canvas data-cab="${c}" width="330" height="270" aria-hidden="true"></canvas><span><b>${t('c_' + c)}</b><small>${d ? t('plus', { a: inr(d) }) : t('base_p')}</small><i class="faces">${(m.votes || []).filter(v => v.v === c).map(v => img(who(v.w), t('w_' + v.w))).join('')}</i></span>${m.mine && m.mine.v === c ? ic('tick') : ''}</button>`; }).join(''); };
PAGES.fam = {
  help: id => id ? 'fam' : 'fam0',
  html(id) {
    if (!id) { if (!B()) return wait(); const m = { book: B(), lift: S.lift, votes: [] }; return `${strip()}<div class="mk">${bar(1)}<div class="pad" style="padding-bottom:4px"><h1 class="h1">${t('fa_t')}</h1><p class="lead">${t('fa_s')}</p></div></div><div class="pad">${cabins(m, 'none')}</div><div class="dock">${waB('mkfam', t('fa_b'))}</div>`; }
    const m = S.fam; if (!m || m.id !== id) return wait(); const ld = famLead(m), w = S.famWho || (m.mine && m.mine.w) || '';
    return `${strip()}<div class="mk">${bar(1)}<div class="pad" style="padding-bottom:4px"><h1 class="h1">${t('fa_t')}</h1><p class="lead">${gplus(m.lift.stops)}, ${t('ppl', { n: m.lift.cap })}</p></div></div>
      <div class="pad">${m.sender && !m.mine ? '' : `<p class="q">${t('fa_who')}</p><div class="whos">${HOME.map(x => `<button data-do="famwho" data-v="${x}" aria-pressed="${w === x}">${img(who(x))}${t('w_' + x)}</button>`).join('')}</div>`}${m.mine ? `<p class="good" style="margin:10px 0">${img('t_ok')}<span>${t('fa_ok')}</span></p>` : ''}<div id="fcs" style="margin-top:10px">${cabins(m, m.sender && !m.mine ? 'none' : 'famvote')}</div>
        <p class="note" id="flead">${img('t_party')}<span>${ld ? t('fa_lead', { c: t('c_' + ld) }) : m.votes.length ? '=' : t('fa_none')}</span></p>
        <div class="col" style="margin-top:12px">${m.sender ? `${ld ? `<button class="b gold" data-do="famtake" data-v="${ld}">${t('fa_take')}: ${t('c_' + ld)}</button>` : ''}${bellButton('m', m.id, '', t('fa_alert'))}` : `<button class="b line" data-do="go" data-v="">${t('see_price')}</button>`}</div></div><div class="dock">${waB('sendfam', t('send_fam'))}</div>`;
  },
  async load(id) { if (!id) return true; if (!/^[a-z0-9]{4,16}$/.test(id)) throw Object.assign(new Error('id'), { code: 'none' }); S.fam = await api('/fam/' + id, { a: me() }); seen.m = S.fam.votes.length; },
  after(id) { drawCabins($('#app') || document, S.fam && S.fam.id === id ? S.fam.lift : S.lift); FM.stop && FM.stop(); FM.stop = null; if (id && S.fam && S.fam.id === id) FM.stop = watch(async () => { const q = await api('/fam/' + id, { a: me() }, 9000); if (S.fam && S.fam.id === id && JSON.stringify(q.votes) !== JSON.stringify(S.fam.votes)) { S.fam = q; draw(true); } }); },
  leave() { FM.stop && FM.stop(); FM.stop = null; S.famWho = ''; }
};

Object.assign(DO, {
  none: () => {},
  mkvote: (v, b) => busy(b, async () => { const name = (V.name || mem.soc || '').trim(); const p = await api('/plan', { lift: cleanLift({ ...LIFT, ...S.lift }), name, lang, a: me() }); keep({ soc: name }); take(p); swap('v/' + p.id); }),
  flat: v => pickFlat(v), noclear: () => { V.clear = ''; $$('.front .sel').forEach(b => b.classList.remove('sel')); $('#vdock').innerHTML = askBar(S.plan); },
  vote: (v, b) => busy(b, async () => { const f = V.flat; try { take(await api(`/plan/${S.plan.id}/vote`, { a: me(), flat: f, v })); } catch (e) { if (e.code === 'taken' && S.plan.sender) { V.clear = f; V.flat = ''; $('#vdock').innerHTML = askBar(S.plan); return; } throw e; } V.flat = ''; keep({ won: 1 }); dispatchEvent(new Event('won')); draw(true); $(`.flat[data-v="${f}"]`)?.classList.add('pop'); }),
  clearflat: (v, b) => busy(b, async () => { const f = V.clear; take(await api(`/plan/${S.plan.id}/clear`, { a: me(), flat: f })); V.clear = ''; draw(true); }),
  sendvote: (v, b) => busy(b, () => send('vote', (S.plan.name ? S.plan.name + ': ' : '') + t('tx_vote'), link('vote', S.plan.id))),
  planlift: () => { S.lift = { ...LIFT, ...S.plan.lift }; save(); go('lift'); }, planbook: () => { S.lift = { ...LIFT, ...S.plan.lift }; S.draft.plan = S.plan.id; save(); go('book'); },
  mkfam: (v, b) => busy(b, async () => { S.fam = await api('/fam', { lift: cleanLift({ ...LIFT, ...S.lift }), a: me() }); swap('fam/' + S.fam.id); }),
  famwho: v => { S.famWho = v; $$('.whos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
  famvote: (v, b) => busy(b, async () => { const w = S.famWho || (S.fam.mine && S.fam.mine.w); if (!w) { toast(t('fa_who')); $('.whos')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; } S.fam = await api(`/fam/${S.fam.id}/vote`, { a: me(), w, v }); keep({ won: 1 }); dispatchEvent(new Event('won')); draw(true); }),
  famtake: v => { S.lift = { ...LIFT, ...S.fam.lift, cabin: v }; save(); go('lift'); }, sendfam: (v, b) => busy(b, () => send('fam', t('tx_fam'), link('fam', S.fam.id)))
});
