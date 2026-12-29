/* law.js: what the law of Maharashtra asks of a lift that already runs: nine things, in the order in which the page asks them.
   Read word for word in the Maharashtra Lifts, Escalators and Moving Walks Act, 2017 (Gazette of 17 January 2018) and in the Rules, 2026 (Gazette of 28 October 2026).
   The first three are new: rule 9(3) gives lifts that already run one year from the day the rules were published. The other six hold today.
   No page is needed here: the same file runs on the phone, on the owner's page, in the order server and in the tests. */
import { DUE, dayIn, daysLeft } from './due.js'; export { DUE, daysLeft };
/* name, picture, where it stands: [act = section, rule = rule] */
export const LAW = [
  ['cctv', 't_camera', [['rule', '9(3)']]],
  ['ard', 't_batt', [['rule', '9(3)']]],
  ['old', 't_team', [['rule', '9(3)']]],
  ['lic', 't_paper', [['act', '11'], ['rule', '10(8)']]],
  ['insp', 'p_qc', [['act', '17']]],
  ['amc', 'p_tech', [['act', '18'], ['rule', '10(7)']]],
  ['test', 't_clip', [['rule', '10(2)']]],
  ['ins', 't_shield', [['act', '23']]],
  ['log', 't_pen', [['act', '24'], ['rule', '10(5)']]]
];
export const NEW = 3, NONE = '-'.repeat(LAW.length);
/* the answers are nine letters: y = yes, n = no, d = not known, - = not answered yet */
export const goodLaw = s => typeof s === 'string' && s.length === LAW.length && /^[ynd-]+$/.test(s);
/* the first three are answered: from here on there is something to show and to send */
export const ready3 = s => goodLaw(s) && !s.slice(0, NEW).includes('-');
export const which = (s, a) => LAW.filter((q, i) => a.includes(s[i]));
export function sumUp(s) { const n = (a, b, c) => [...s.slice(a, b)].filter(q => q === c).length; return { due: n(0, NEW, 'n'), late: n(NEW, 9, 'n'), ask: n(0, 9, 'd'), yes: n(0, 9, 'y'), open: n(0, 9, '-'), three: n(0, NEW, 'y') }; }
/* in a link: the nine letters and the day on which they were given, nothing else. nnd------.261229 */
export const writeLaw = o => `${o.s}.${o.at.slice(2).replace(/-/g, '')}`;
export function readLaw(d, now = Date.now()) {
  const m = /^([ynd-]{9})\.(\d\d)(\d\d)(\d\d)$/.exec(d || ''); if (!m || !ready3(m[1])) return null; const at = `20${m[2]}-${m[3]}-${m[4]}`, ms = Date.parse(at);
  return Number.isFinite(ms) && dayIn(ms) === at && at >= '2026-10-28' && ms <= now + 2 * 864e5 ? { s: m[1], at } : null;
}
/* what comes in with an enquiry: the answers, how many lifts, how many floors */
export const LIFTS = [1, 20], FLOORS = [2, 60];
export const cleanLaw = v => v && ready3(v.s) && [[v.n, LIFTS], [v.f, FLOORS]].every(([q, [a, b]]) => Number.isInteger(q) && q >= a && q <= b) ? { s: v.s, n: v.n, f: v.f } : null;
/* the same for the office, in lines: the lift, what is missing, what nobody knows. t = the words in the language that is wanted */
export function lawLines(l, t) { const names = a => which(l.s, a).map(q => t('lx_' + q[0])).join(', '), n = names('n'), d = names('d'); return [t('lw_run', { n: l.n, f: l.f }), ...(n ? [t('lw_n', { l: n })] : []), ...(d ? [t('lw_d', { l: d })] : []), ...(n || d ? [] : [t('lw_y')])]; }
