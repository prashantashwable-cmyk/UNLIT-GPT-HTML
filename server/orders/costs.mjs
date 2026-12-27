/* costs.mjs: what a lift costs us and where the sliders start. The owner changes them on the owner's page; they are kept in the server's own tables.
   A customer's phone never gets a cost or a profit. The formulas are in my-lift/owner/rules.js.
   The numbers below are the sample numbers of AIEC Elevator OS (its DEFAULT_CONFIG), so the practice app can show a price. */
export const SAMPLE = {
  sample: true,                                        // true until the owner has put in real costs: then no real order can start
  cost: { auto: 300000, stop: 40000, cap: { 4: 0, 6: 20000, 8: 40000, 10: 60000, 13: 90000 }, cabin: { good: 0, better: 50000, best: 150000 }, install: 60000, transport: 15000, rescue: 35000,
    /* one door on one floor: k = by the way it opens (c is the usual one and already in "auto" and "stop"), f = the metal and g = the glass on top of that */
    door: { k: { c: 22000, t: 24000, h: 32000, q: 38000, w: 12000, m: 13000 }, f: { s: 5000, r: 9000, g: 14000 }, g: { s: 500, h: 2000, f: 6000 } } },
  visit: 500,                                          // what the firm gets for a site check
  extra: { door: 28000, pit: 45000, head: 40000, rail: 9000, cable: 12000, access: 15000 },   // things the site check may find, our cost
  gst: 18, first: 160, low: 130, show: 'exact',        // first price = cost × 1.60, lowest = cost × 1.30
  fee: 499, token: 10000, tokenWhen: 'sign', leave: 5, maxOpen: 5, open: true,
  pay: [30, 40, 20, 10], warranty: 12, amc: 15000, visits: 12, valid: 30, fastDays: 7, twoDays: 90,
  civil: [60000, 150000], shaft: [200000, 500000]      // building work by the customer's own contractor, a rough guide only
};
export { SLIDERS, cost, book, profit, change, extraRows } from '../../my-lift/owner/rules.js';
