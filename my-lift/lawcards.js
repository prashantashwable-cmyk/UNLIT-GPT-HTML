/* lawcards.js: what goes out from the page "Is your lift legal?": the card for the WhatsApp group, with a text that can be read without opening anything, and the notice for the board, A4, with room for two signatures. */
import { LAW, NEW, ready3, readLaw, writeLaw, sumUp, daysLeft } from './law.js';
import { t, mem, keep, esc } from './ui.js';
import './words-order.js';
import './words-legal.js';
import { mine, dateLine, where, leftLine, three } from './legal.js';
import { W, NAVY, GOLD, INK, F, got, put, rr, grad, stand, mark } from './canvas.js';
import { drawQr } from './qr.js';
import { KIND, card } from './cards.js';

const PIC = { y: 't_ok', n: 't_no', d: 't_help' }, SIGN = { y: '✅', n: '❌', d: '❓', '-': '▫️' }, six = s => s.slice(NEW).replace(/-/g, '') !== '', all = LAW.map(q => q[1]).concat('t_ok', 't_no', 't_help');
const need = d => readLaw(d) || ready3(mine().s) ? '' : 'legal', def = () => ({ ...mine() });
const text = o => {
  const line = ([k], i) => `${SIGN[o.s[i]]} ${t('ln_' + k)}`;
  return `*${t('lg_h')}*\n${t('lg_in', { d: dateLine(o.at) })}\n\n*${t('lg_tnew')}*\n${leftLine()} (${t('qz_rule', { n: '9(3)' })})\n${LAW.slice(0, NEW).map(line).join('\n')}${six(o.s) ? `\n\n*${t('lg_now')}*\n${LAW.slice(NEW).map((q, i) => line(q, i + NEW)).join('\n')}` : ''}\n\n${t('lg_leg')}\n\n${t('lg_go')}`;
};

/* ---------- the card ---------- */
KIND.legal = {
  anew: 1, need, def, read: d => readLaw(d), write: writeLaw, names: () => all, call: () => t('lg_c'), text, own: 'lg_mine', form: () => `<div class="duo"><button class="b pale" data-do="go" data-v="legal">${t('ow_edit')}</button><button class="b pale" data-do="go" data-v="make/lboard">${t('lg_a4')}</button></div>`,
  draw(g, x, o) {
    const s = o.s, n = daysLeft(), [h, , c] = three(s), q = sumUp(s), more = six(s), pad = 48, w = W - 2 * pad; g.fillStyle = grad(g, 0, x.b, '#1D5CA8', '#0F356B', '#0A2142'); g.fillRect(0, 0, W, x.H);
    let y = put(g, t('lg_h'), pad, x.t, { s: x.tall ? 92 : 78, w: 790, max: w, c: '#fff', lines: x.tall ? 2 : 1, lh: 1.12 }).y + 6;
    /* how long there is still time. The picture in front of the link (still) is made once and stands before every answer: it says only the date and asks, so it never names a result that is not theirs */
    if (o.still || n < 2) y = put(g, o.still ? t('lg_tnew') : `${leftLine(n)}, ${t('lg_till')}`, pad, y, { s: 54, w: 720, max: w, c: GOLD, lines: 1 }).y + 14;
    else { const b = put(g, String(n), pad, y - 6, { s: 150, w: 840, max: 380, c: GOLD, lh: 1.06 }), X = pad + b.w + 26; put(g, t('lg_left', { n: '' }).trim(), X, y + 20, { s: 56, w: 760, max: W - pad - X, c: '#fff' }); put(g, t('lg_till'), X, y + 86, { s: 42, w: 600, max: W - pad - X, c: '#C9DAF0' }); y = b.y + 4; }
    if (!o.still) y = put(g, h, pad, y, { s: x.tall ? 96 : 84, w: 800, max: w, c: c === 'y' ? '#8FE3B4' : c === 'n' ? '#FFB3A6' : '#FFE09A', lh: 1.16 }).y + 14;
    const low = more ? x.tall ? 560 : 112 : 0, room = x.b - y - low - 26, rh = Math.min(o.still ? 250 : x.tall ? 190 : 176, room / NEW), row = (i, Y, H, z) => { const [k, p] = LAW[i]; rr(g, pad, Y, w, H - 14, 30, 'rgba(255,255,255,.96)'); stand(g, p, pad + H * .52, Y + H - 24, H - 40); put(g, t('ln_' + k), pad + H + 6, Y + (H - 14) / 2, { s: z, w: 720, max: w - 2 * H - 14, va: 'mid', lines: 2, lh: 1.1, c: INK }); if (s[i] !== '-') stand(g, PIC[s[i]], W - pad - H * .48, Y + H - 28, H - 42); };
    for (let i = 0; i < NEW; i++) row(i, y + i * rh, rh, 52); y += NEW * rh + 8; if (!more) return;
    if (x.tall) { put(g, t('lg_more'), pad, y, { s: 46, w: 720, max: w, c: '#fff' }); y += 64; const h2 = Math.min(82, (x.b - y - 14) / 6); for (let i = NEW; i < 9; i++) row(i, y + (i - NEW) * h2, h2 + 4, 34); return; }
    /* the six in one line: how many yes, no, not known */
    rr(g, pad, y, w, 96, 26, 'rgba(255,255,255,.14)'); const list = [['y', q.yes - q.three], ['n', q.late], ['d', q.ask - (NEW - q.due - q.three)]].filter(r => r[1] > 0); let X = W - pad - 20; for (const [a, v] of list.reverse()) { g.font = F(56, 800); const tw = g.measureText(String(v)).width; put(g, String(v), X - tw, y + 48, { s: 56, w: 800, c: '#fff', va: 'mid' }); stand(g, PIC[a], X - tw - 44, y + 82, 68); X -= tw + 100; } put(g, t('lg_more'), pad + 26, y + 48, { s: 42, w: 680, max: X - pad - 40, c: '#fff', va: 'mid', lines: 2, lh: 1.06 });
  }
};

/* ---------- the notice for the board ---------- */
const name = () => String(mem.lawname || '');
KIND.lboard = {
  a4: 1, z: 1.35, anew: 1, need, def, read: d => readLaw(d), write: writeLaw, names: () => all, call: () => '', text, own: 'lg_mine', txt: (o, k, v) => keep({ lawname: String(v).slice(0, 60) }),
  form: () => card(`<label class="f" style="margin:0">${t('lb_name')}<input type="text" data-txt="lawname" maxlength="60" autocomplete="off" value="${esc(name())}"></label><p class="mut sm" style="margin-top:8px">${t('lb_priv')}</p>`),
  draw(g, x, o, page, u) {
    const s = o.s, q = sumUp(s), L = 70, w = x.W - 2 * L, [h, , c] = three(s); g.fillStyle = '#fff'; g.fillRect(0, 0, x.W, x.H); g.fillStyle = NAVY; g.fillRect(0, 0, x.W, 262); g.fillStyle = GOLD; g.fillRect(0, 262, x.W, 10);
    put(g, t('lb_t'), L, 34, { s: 40, w: 760, max: w, c: GOLD }); put(g, t('lg_h'), L, 84, { s: 80, w: 800, max: w, c: '#fff' }); if (name().trim()) put(g, name().trim(), L, 188, { s: 42, w: 660, max: w, c: '#C9DAF0' });
    let y = put(g, t('lb_to', { d: t('lg_in', { d: dateLine(o.at) }) }), L, 294, { s: 32, w: 560, max: w, lines: 2, c: INK, lh: 1.32 }).y + 14;
    rr(g, L, y, w, 104, 24, '#FFF0C4', '#E0B23A', 3); stand(g, PIC[c], L + 60, y + 90, 76); put(g, h, L + 116, y + 14, { s: 42, w: 800, max: w - 140 }); put(g, `${t('lg_tnew')}: ${leftLine()}`, L + 116, y + 62, { s: 27, w: 620, max: w - 140, c: '#6B4600' }); y += 122;
    rr(g, L, y, w, 46, 12, '#E3EDFA'); put(g, t('lb_1'), L + 18, y + 23, { s: 26, w: 720, max: 700, va: 'mid' }); put(g, t('lb_2'), x.W - L - 226, y + 23, { s: 26, w: 720, max: 210, va: 'mid' }); y += 50;
    const rh = 78; LAW.forEach(([k, , at], i) => {
      const Y = y + i * rh, a = s[i]; g.fillStyle = '#C5D2E0'; g.fillRect(L, Y + rh - 2, w, 2); put(g, `${i + 1}.`, L + 10, Y + 10, { s: 32, w: 760, max: 50 }); put(g, t('ln_' + k), L + 62, Y + 7, { s: 32, w: 700, max: w - 310, c: INK, min: 24 }); put(g, `${t(i < NEW ? 'lg_by' : 'lg_now')}: ${where(at)}`, L + 62, Y + 45, { s: 22, w: 540, max: w - 310, c: '#475C75', min: 17 });
      if (a === '-') rr(g, x.W - L - 220, Y + 15, 46, 46, 10, null, '#7B8CA0', 3); else { stand(g, PIC[a], x.W - L - 196, Y + 64, 52); put(g, t('lb_' + a), x.W - L - 160, Y + rh / 2 - 1, { s: 29, w: 760, max: 156, c: { y: '#0B6B39', n: '#A3241A', d: '#7A4E00' }[a], va: 'mid', min: 20 }); }
    }); y += 9 * rh + 18;
    const Q = 208, left = w - Q - 60; if (q.due + q.late) { const e = put(g, t('lb_do'), L, y, { s: 29, w: 600, max: left, lines: 3, c: INK, lh: 1.3 }); g.fillStyle = '#54667A'; g.fillRect(L, e.y + 50, 330, 3); } else if (!q.ask && !q.open) put(g, `${t('lg_all9')}. ${t('lg_keep')}`, L, y, { s: 30, w: 640, max: left, lines: 4, c: '#0B6B39', lh: 1.3 });
    const base = 1586; g.fillStyle = '#54667A'; for (const [i, k] of ['lb_s1', 'lb_s2'].entries()) { const X = L + i * (left / 2); g.fillRect(X, base, left / 2 - 40, 3); put(g, t(k), X, base + 10, { s: 28, w: 680, max: left / 2 - 40, c: '#475C75' }); }
    const X = x.W - L - Q - 14, Y = 1376; rr(g, X - 14, Y - 14, Q + 28, Q + 28, 20, '#fff', NAVY, 6); drawQr(g, u, X, Y, Q); put(g, t('lb_qr'), X + Q / 2, Y + Q + 22, { s: 25, w: 700, max: Q + 60, al: 'center', lines: 2, lh: 1.14 });
    t('lb_own').split(/(?<=[.।]) /).forEach((q, i) => put(g, q, x.W - L, x.H - 84 + i * 30, { s: 23, w: 600, max: 500, al: 'right', c: '#475C75' })); mark(g, L, x.H - 90, 58, { c: NAVY, c2: '#475C75', max: 600, sub: t('app') });
  }
};
