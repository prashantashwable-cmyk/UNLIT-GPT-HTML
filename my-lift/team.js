/* team.js: one lift, many people on the site. Whoever builds sets the sizes once and hands every person a sheet with only that person's part. Each of them works for other builders too: "make them for my site" stands under every sheet.
   Here as well: the check of a shaft that is already cast, and the page "to whom do you send?". */
import { CAPS, flatsOf, inr } from './engine.js';
import { $, t, L, bar, ic, img, esc, mem, keep, lang, toast } from './ui.js';
import './words-tools.js';
import './words-team.js';
import { S, B, PAGES, DO, go, gplus, soc, strip, quote, draw as again } from './state.js';
import { W, NAVY, GOLD, got, put, rr, grad, stand, plate } from './canvas.js';
import { KIND, nums, row, card, chips, M, redo } from './cards.js';
import { blue, LEAD } from './builder.js';
import { usual, right, read, write, warn, fits, fix, car, geo, mass, kw, amp, travel, best, almost, HOLE, DOORH } from './shaft.js';
import { month } from './power.js';
import { doorOf } from './doorway.js';
import { lastSizes } from './spec.js';

export const ROLES = ['arch', 'eng', 'civ', 'ele', 'own', 'flat'];
const PIC = { arch: 't_plan', eng: 'p_qc', civ: 't_tape', ele: 't_spark', own: 't_coins', flat: 't_tower' }, NEW = 10;          // the price rules go up to ten stops
const proj = () => (mem.fill || {}).proj || '', by = () => (mem.fill || {}).by || '', done = () => (mem.team || []).filter(r => ROLES.includes(r)), rs = n => n < 10 ? '₹' + Math.round(n * 10) / 10 : inr(Math.round(n));
const len = (k, w, v) => `<div class="rowq"><span>${t(w)}</span><span class="mmf"><input class="nr" inputmode="numeric" maxlength="5" data-mk="${k}" value="${v}" aria-label="${t(w)}, mm"><small>mm</small></span></div>`;
/* what this lift takes from the meter of a building with so many flats: six rides a flat every day, 300 units for lamps and pump */
const power = o => month({ stops: o.stops, cap: o.cap, machine: 'gearless', rides: Math.min(600, Math.max(10, o.flats * 6)), light: 'auto', sleep: 0, meter: 'soc', other: 300, flats: o.flats, alone: 0, phase: 0, own: 0 });
const priced = o => { o.tot = S.shop && o.stops <= NEW ? quote({ ...S.lift, stops: o.stops, cap: o.cap }, {}).total : 0; return o; };

/* the sheet of one person: the number that matters most, the others in rows, and what to look after. Numbers only, all from shaft.js, power.js and the price rules */
export function sheet(o) {
  const mm = (...n) => n.join(' × ') + ' mm', m = mass(o), hole = mm(o.door + 2 * HOLE, DOORH + HOLE), shaft = ['jr_shaft', mm(o.w, o.d)], g = gplus(o.stops), size = [t('jr_size'), t('jr_sizev', { n: o.cap, g })], p = power(o);
  const days = LEAD.reduce((a, r) => a + r[1], 0), form = n => t('jr_form', { n }), out = {
    arch: { big: shaft, rows: [size, ['jr_pit', mm(o.pit)], ['jr_head', mm(o.head)], ['jr_hole', hole], [t('jr_way', { g }), mm(travel(o))], ['jr_sign', form('C')]], ticks: [] },
    eng: { big: ['jr_f1', m.pit + ' kN'], rows: [['jr_f2', m.cwpit + ' kN'], ['jr_kg', inr(m.all).slice(1) + ' kg'], ['jr_cw', inr(m.cw).slice(1) + ' kg'], shaft, ['jr_sign', form('D')]], ticks: ['eng1', 'eng2'] },
    civ: { big: shaft, rows: [['jr_pit', mm(o.pit)], ['jr_head', mm(o.head)], ['jr_hole', hole]], ticks: ['civ1', 'civ2', 'civ3', 'civ4'] },
    ele: { big: ['jr_mot', kw(o) + ' kW'], rows: [['jr_sup', t('jr_supv')], ['jr_amp', amp(o) + ' A']], ticks: ['ele1', 'ele2', 'ele3', 'ele4'] },
    own: { big: o.tot ? ['jr_price', L(o.tot)] : size, rows: [...(o.tot ? [size] : []), ['jr_lead', t('dt_n', { n: days })], ['jr_el', rs(p.rs)], ['jr_perm', t('jr_y1')], ['jr_lic', t('jr_y20')]], ticks: ['own1'] },
    flat: { big: ['jr_flat', rs(p.flat)], rows: [size, ['jr_flats', String(o.flats)], ['jr_ride', rs(p.ride)]], ticks: ['flat1', 'flat2', 'flat3'] }
  }[o.r]; return out;
}
const word = k => /^jr_/.test(k) ? t(k) : k;

KIND.job = {
  def: () => priced({ r: ROLES.find(r => !done().includes(r)) || 'arch', ...lastSizes(), flats: soc() ? flatsOf(S.lift) : Math.min(240, mem.flats || Math.max(2, (S.lift.stops - 1) * 2)) }),
  read(d) { const p = String(d).split('.'); if (p.length !== 13) return null; const a = nums([p[0], p[11], p[12]].join('.'), [0, ROLES.length - 1], [2, 240], [0, 999999]), z = read(p.slice(1, 11).join('.')); return a && z && { r: ROLES[a[0]], ...z, flats: a[1], tot: a[2] * 100 }; },
  write: o => [ROLES.indexOf(o.r), write(o), o.flats, Math.round((o.tot || 0) / 100)].join('.'),
  names: o => [PIC[o.r], 't_ok'], call: () => t('jo_c'), text: o => t('jo_tx', { w: t('jt_' + o.r) }), keep: o => keep({ sizes: write(o), sizedoor: doorOf(S.lift), flats: o.flats }), change: priced, txt: (o, k, v) => keep({ fill: { ...(mem.fill || {}), [k]: String(v).slice(0, 160) } }),
  tabs: o => ROLES.map(r => `<button data-do="mk" data-id="r" data-v="${r}" aria-pressed="${o.r === r}">${done().includes(r) ? `<span class="sentt">${ic('tick')}</span>` : ''}${t('jw_' + r)}</button>`).join(''),
  set(o, k, v) {
    if (k === 'r') { if (ROLES.includes(v)) o.r = v; const c = $('.cardpic'); if (c && c.getBoundingClientRect().top < 0) scrollTo({ top: 0, behavior: 'auto' }); }
    else if (k === 'cap') { const was = usual(o.cap, o.stops), now = usual(+v, o.stops), same = o.w === was.w && o.d === was.d; o.cap = +v; if (same) Object.assign(o, { w: now.w, d: now.d, door: now.door, cw: now.cw }); } else if (k === 'w' || k === 'd') o[k] = right(k, v, o[k]); else o[k] = +v;
  },
  form(o) {
    const n = done().length; return `<div class="sentn"><b>${n === ROLES.length ? t('jo_done') : t('jo_n', { a: n, b: ROLES.length })}</b><i>${ROLES.map(r => `<u${done().includes(r) ? ' class="on"' : ''}></u>`).join('')}</i></div>` + card(`<h2>${t('jo_t')}</h2><p class="mut" style="margin:-4px 0 8px">${t('jo_s')}</p><p class="q">${t('who_rides')}</p>` + chips('cap', CAPS.map(c => [c, c]), o.cap).replace('three', 'five') + row('stops', 'floors_l', o.stops, 2, 20) + len('w', 'pn_w', o.w) + len('d', 'pn_d', o.d) + row('flats', 'eb_flats', o.flats, 2, 240));
  },
  more(o) {
    const l = warn(o).filter(q => q.kind === 'no'); return `${l.map(q => `<p class="note" style="margin-bottom:10px">${img('t_warn')}<span>${q.k === 'car' && !q.v.n ? t('pw_car0') : t('pw_' + q.k, q.v)}</span></p>`).join('')}${l.length ? `<button class="b gold" data-do="jobfix" style="margin-bottom:12px">${t('pw_fix')}</button>` : ''}
      <div class="card"><label class="f" style="margin:0">${t('jo_proj')}<input type="text" data-txt="proj" maxlength="60" autocomplete="off" value="${esc(proj())}"></label><label class="f">${t('jo_by')}<input type="text" data-txt="by" maxlength="60" autocomplete="name" placeholder="${t('jo_byp')}" value="${esc(by())}"></label><p class="mut sm" style="margin-top:8px">${t('jo_priv')}</p></div><button class="b line" data-do="go" data-v="make/plan">${t('jo_all')}</button>${done().length ? `<button class="b line" data-do="jobnew" style="margin-top:10px">${t('jo_new')}</button>` : ''}`;
  },
  /* sent: this person has the sheet, the next one's is on the page */
  sent(o) {
    keep({ team: [...new Set([...done(), o.r])] }); const n = done().length, next = ROLES.find(r => !done().includes(r)); toast(next ? `${t('jo_n', { a: n, b: ROLES.length })}. ${t('jo_next', { w: t('jw_' + next) })}` : t('jo_done')); if (next) { o.r = next; again(false); } else redo();
  },
  own: 'jo_mine',
  /* somebody got a sheet: what that person can do with it at once */
  gotmore(o) {
    const to = { arch: 'make/plan/' + write(o), eng: `make/form/d.${lang === 'en' ? 0 : 1}.0.0`, civ: `make/fit/${o.w}.${o.d}`, ele: `make/form/load.${lang === 'en' ? 0 : 1}.0.0`, own: 'docs', flat: 'make/bill' }[o.r]; return `<button class="card rowb" data-do="go" data-v="${to}">${img(PIC[o.r], '', 'width="58"')}<span><b>${t('jg_' + o.r)}</b></span>${ic('next')}</button>`;
  },
  draw(g, x, o) {
    blue(g, x); const s = sheet(o), z = x.tall ? 1.24 : 1, name = proj(), mine = !M.got; let y = put(g, t('jt_' + o.r), 52, x.t, { s: 74 * z, w: 760, max: 740, c: '#fff', lines: 2, lh: 1.12, min: 44 }).y; stand(g, PIC[o.r], 916, x.t + 214 * z, 206 * z);
    if (name && mine) { plate(g, name, 48, y + 12, { s: 40, h: 68, bg: '#FFF0C4', c: NAVY, max: 700 }); y += 88; } y = Math.max(y, x.t + 176 * z);
    y = put(g, word(s.big[0]), 52, y + 16, { s: 42 * z, w: 640, max: 740, c: '#C9DAF0', min: 28 }).y; y = put(g, s.big[1], 48, y - 6, { s: 138 * z, w: 830, max: 984, c: GOLD, lh: 1.12, min: 70 }).y + 14;
    const from = mine && by(), low = x.b - (from ? 112 : 62), n = s.rows.length + s.ticks.length * .86, h = Math.min(98 * z, (low - y - (s.ticks.length ? 22 : 0) - 16) / n), rh = s.rows.length * h; rr(g, 40, y, 1000, rh, 28, '#fff');
    s.rows.forEach(([a, b], i) => { const Y = y + i * h; if (i) { g.fillStyle = '#E1E9F3'; g.fillRect(66, Y - 1, 948, 3); } const v = put(g, String(b), 1010, Y + h / 2 + 1, { s: Math.min(50, h * .56), w: 800, max: 470, al: 'right', va: 'mid', min: 24 }); put(g, word(a), 70, Y + h / 2 + 1, { s: Math.min(38, h * .43), w: 640, max: 900 - v.w, va: 'mid', c: '#33475E', lines: 2, lh: 1.05, min: 22 }); });
    y += rh + 20; s.ticks.forEach((k, i) => { const H = h * .86, Y = y + i * H, q = Math.min(50, H * .72); stand(g, 't_ok', 78, Y + H / 2 + q / 2, q); put(g, t('jk_' + k), 118, Y + H / 2 + 1, { s: Math.min(40, H * .56), w: 660, max: 916, c: '#fff', va: 'mid', lines: 2, lh: 1.04, min: 24 }); });
    if (from) put(g, t('jo_from', { a: from }), 540, x.b - 104, { s: 40, w: 720, max: 984, al: 'center', c: '#FFE3A3', min: 24 }); put(g, t('jo_smp'), 540, x.b - 50, { s: 28, w: 600, max: 984, al: 'center', c: '#A9C3E6', min: 20 });
  }
};

/* ---------- a shaft that is already there: which lift goes in? ---------- */
const FT = 304.8, INCH = 25.4, feet = mm => { const i = Math.round(mm / INCH); return [Math.floor(i / 12), i % 12]; }, SIDE = [600, 4000], side = v => Math.max(SIDE[0], Math.min(SIDE[1], Math.round(v)));
const inft = o => { [o.wf, o.wi] = feet(o.w); [o.df, o.di] = feet(o.d); return o; };
const says = o => { const q = best(o.w, o.d); return q ? t('ppl', { n: q.cap }) : t('ft_no'); };
KIND.fit = {
  def: () => inft({ w: 1900, d: 1700, ...(mem.fit || {}) }), read: d => { const v = nums(d, SIDE, SIDE); return v && inft({ w: v[0], d: v[1] }); }, write: o => [o.w, o.d].join('.'), names: () => ['w_aai', 'w_baba', 'w_aaji', 'w_ajoba', 'w_me', 't_warn'], call: () => t('ft_c'), text: o => t('ft_tx', { w: o.w, d: o.d, r: says(o) }), change: inft, keep: o => keep({ fit: { w: o.w, d: o.d } }),
  set(o, k, v) {
    if (k === 'u') return keep({ inch: v === 'ft' ? 1 : 0 }); const n = parseInt(v, 10); if (!Number.isFinite(n)) return; if (k === 'w' || k === 'd') { o[k] = side(n); return; }
    const a = k[0], f = k[1] === 'f' ? Math.max(0, Math.min(13, n)) : o[a + 'f'], i = k[1] === 'i' ? Math.max(0, Math.min(11, n)) : o[a + 'i']; o[a] = side(f * FT + i * INCH);
  },
  form(o) {
    const one = (k, w) => mem.inch ? `<div class="rowq"><span>${t(w)}</span><span class="mmf"><input class="nr sm2" inputmode="numeric" maxlength="2" data-mk="${k}f" value="${o[k + 'f']}" aria-label="${t(w)}, ${t('ft_f')}"><small>${t('ft_f')}</small><input class="nr sm2" inputmode="numeric" maxlength="2" data-mk="${k}i" value="${o[k + 'i']}" aria-label="${t(w)}, ${t('ft_i')}"><small>${t('ft_i')}</small></span></div>` : len(k, w, o[k]);
    return card(`<p class="q">${t('ft_q')}</p>` + chips('u', [['mm', t('ft_mm')], ['ft', t('ft_ft')]], mem.inch ? 'ft' : 'mm').replace('three', 'two') + one('w', 'ft_w') + one('d', 'ft_d'));
  },
  more(o) {
    const q = best(o.w, o.d), c = q && car(q), l = almost(o.w, o.d); return `${q ? `<p class="${q.sure ? 'good' : 'note'}">${img(q.sure ? 't_ok' : 't_warn')}<span><b>${t('ppl', { n: q.cap })}.</b> ${t('ft_car', { w: c[0], d: c[1], n: q.door })}${q.sure ? '' : ' ' + t('ft_tight')}</span></p>` : `<p class="note">${img('t_warn')}<span><b>${t('ft_no')}.</b> ${t('ft_no2')}</span></p>`}
      ${l.length ? `<div class="card" style="margin-top:12px">${l.map(a => `<p class="q" style="margin:4px 0">${t('ft_more', { n: a.n, k: t('ft_k' + a.k), c: a.cap })}</p>`).join('')}</div>` : ''}${q ? `<button class="b line" data-do="go" data-v="make/plan/${write({ ...usual(q.cap, S.lift.stops), ...q, stops: S.lift.stops, w: Math.round(o.w / 10) * 10, d: Math.round(o.d / 10) * 10 })}" style="margin-top:12px">${t('ft_draw')}</button>` : ''}<button class="b line" data-do="go" data-v="make/job" style="margin-top:10px">${t('jo_t')}</button><p class="mut sm" style="margin-top:10px">${t('jo_smp')}</p>`;
  },
  draw(g, x, o) {
    blue(g, x); const q = best(o.w, o.d); let y = put(g, q ? t('ft_t') : t('ft_no'), 52, x.t, { s: q ? 66 : 96, w: 760, max: 976, c: '#fff', lines: 2, lh: 1.12 }).y; y = q ? put(g, t('ppl', { n: q.cap }), 48, y - 4, { s: x.tall ? 210 : 172, w: 840, max: 984, c: GOLD, lh: 1.1 }).y : put(g, t('ft_no2'), 52, y + 4, { s: 60, w: 700, max: 976, c: '#FFD0C8', lines: 2, lh: 1.14 }).y;
    /* the shaft from above, with its people in the cabin */
    const top = y + 74, H = x.b - 40 - top, k = Math.min(700 / o.w, H / (o.d + 160)), w = o.w * k, d = o.d * k, X = 590 - w / 2, Y = top, T = 22; g.fillStyle = '#C9D3DF'; g.fillRect(X - T, Y - T, w + 2 * T, d + T); g.fillStyle = '#F4F8FD'; g.fillRect(X, Y, w, d);
    put(g, `${o.w} mm`, X + w / 2, Y - T - 50, { s: 40, w: 760, al: 'center', c: '#fff' }); g.save(); g.translate(X - T - 52, Y + d / 2); g.rotate(-Math.PI / 2); put(g, `${o.d} mm`, 0, -8, { s: 40, w: 760, al: 'center', c: '#fff' }); g.restore();
    if (!q) { stand(g, 't_warn', X + w / 2, Y + d * .5 + Math.min(d, w) * .3, Math.min(d, w) * .6); g.fillStyle = '#C9D3DF'; g.fillRect(X - T, Y + d, w + 2 * T, T); return; }
    const z = geo({ ...q, w: o.w, d: o.d }), [cx, cy, cw, cd] = z.car.map(v => v * k), [da, db] = z.door.map(v => X + v * k); g.fillStyle = '#C9D3DF'; g.fillRect(X - T, Y + d, da - X + T, T); g.fillRect(db, Y + d, X + w + T - db, T); rr(g, da, Y + d - 4, db - da, 14, 4, '#1C918A'); rr(g, X + z.cw[0] * k, Y + z.cw[1] * k, z.cw[2] * k, z.cw[3] * k, 5, '#8FA3BA', NAVY, 3); rr(g, X + cx, Y + cy, cw, cd, 10, '#FFF0C4', '#C8922B', 6);
    const cols = Math.max(1, Math.min(q.cap, Math.round(Math.sqrt(q.cap * cw / cd)))), rows = Math.ceil(q.cap / cols), a = Math.min((cw - 26) / cols, (cd - 26) / rows); for (let i = 0; i < q.cap; i++) { const r = Math.floor(i / cols), inrow = Math.min(cols, q.cap - r * cols), px = X + cx + cw / 2 + ((i % cols) - inrow / 2) * a, py = Y + cy + cd / 2 + (r - rows / 2) * a; g.drawImage(got['w_' + ['aai', 'baba', 'me', 'aaji', 'ajoba'][i % 5]], px + a * .04, py + a * .04, a * .92, a * .92); }
  }
};

/* ---------- to whom do you send? The best things for each kind of person ---------- */
export const TO = [
  ['1', [['make/job', 't_team', 'jo_t', 'job'], ['make/fit', 't_tape', 'bl_fit', 'fit'], ['make/plan', 't_plan', 'bl_plan', 'plan'], ['docs', 't_paper', 'bl_docs', 'docs'], ['doors', 't_door', 'bl_doors', 'doors']]],
  ['2', [['quiz/site', 't_medal', 'qz_site', 'quiz'], ['poll/two', 't_help', 'bl_poll', 'two'], ['make/rush', 't_hourglass', 'bl_rush', 'rush'], ['door/name', 't_door', 'bl_name', 'door']]],
  ['3', [['legal', 't_shield', 'i_legal', 'legal'], ['guess', 't_spark', 'i_guess', 'guess'], ['make/ac', 't_chart', 'ac_t', 'ac'], ['quiz/home', 't_star', 'qz_home', 'qh'], ['film', 't_camera', 'i_film', 'film']]],
  ['4', [['legal', 't_shield', 'i_legal', 'legal'], ['make/bill', 't_calc', 'bl_bill', 'bill'], ['make/sun', 't_sun', 'bl_sun', 'sun'], ['doors', 't_door', 'mo_doors', 'doors'], ['vnew', 't_tower', 'i_vote', 'vote'], ['job/flat', 't_card', 'jt_flat', 'flat'], ['make/photo', 't_image', 'i_photo', 'photo']]]
];
PAGES.pass = {
  html: () => `${strip()}<div class="mk">${bar(1)}<div class="pad" style="padding-bottom:4px"><h1 class="h1">${t('wo_t')}</h1><p class="lead">${t('wo_s')}</p></div></div><div class="pad">${TO.map(([n, l], i) => `<h2 class="who4" style="margin-top:${i ? 24 : 4}px">${img(['t_wrench', 't_deal', 't_home', 't_tower'][i], '', 'width="44" height="44"')}${t('wo_' + n)}</h2><div class="tools">${l.map(([h, p, w, s]) => `<button data-do="${h === 'job/flat' ? 'jobflat' : 'go'}" data-v="${h}">${img(p)}<b>${t(w)}</b><small>${t('wo_' + s)}</small></button>`).join('')}</div>`).join('')}</div>`
};
Object.assign(DO, {
  jobfix: () => { Object.assign(M.o, fix(M.o)); if (!fits(M.o)) Object.assign(M.o, usual(M.o.cap, M.o.stops)); redo(); }, jobnew: () => { keep({ team: [], fill: { ...(mem.fill || {}), proj: '' } }); M.o.r = ROLES[0]; again(false); },
  jobflat: () => { S.give = { kind: 'job', o: { r: 'flat' } }; go('make/job'); }
});
