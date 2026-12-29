/* due.js: the last day for a camera, a rescue device and overload protection in lifts that already run (Lift rules 2026, rule 9(3)). A file of its own, because the first page needs only this. */
export const DUE = '2027-10-28';
/* days in India until the last day: 0 = today is the last day, less than 0 = it has gone by */
export const dayIn = ms => new Date(ms + 5.5 * 36e5).toISOString().slice(0, 10);
export const daysLeft = (now = Date.now()) => Math.round((Date.parse(DUE) - Date.parse(dayIn(now))) / 864e5);
