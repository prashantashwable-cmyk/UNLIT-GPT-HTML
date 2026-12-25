/* msg.js: one message of an order → one line of text. A plain script without import or export, because the pages and the helper in the background (sw.js) both use it.
   words(key, values) gives a line in the language of this phone. */
self.msgText = (m, words) => {
  const v = { ...(m.v || {}) }, rupees = n => { const s = String(Math.abs(Math.round(n))), h = s.slice(0, -3); return '₹' + (h ? h.replace(/\B(?=(\d\d)+$)/g, ',') + ',' : '') + s.slice(-3); };
  if (v.d) { const x = new Date(v.d + 'T12:00:00Z'); v.d = words('dow').split(' ')[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + words('mon').split(' ')[x.getUTCMonth()]; }
  if (v.p) v.p = words(v.p); if (typeof v.n === 'number') v.n = rupees(v.n); if (v.k) v.k = words('fk_' + v.k); if (v.s) v.s = words('rs_' + v.s); if (v.why) v.why = words('why_' + v.why);
  return words(m.w, v).replace(/[:\s]+$/, '');
};
