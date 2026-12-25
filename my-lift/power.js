/* power.js: how much electricity a lift takes in a month and what that adds to the bill. Only rules, no page: the tests run the same file.
   Three things eat electricity, each worked out by itself:
     rides    lifting what the counterweight does not balance, over the average way, through the losses of the motor, plus starting, braking and the doors
     light    lamp and fan in the cabin: while somebody rides and five minutes after, or the whole day
     waiting  the control, the battery of the rescue device and the camera, 24 hours a day
   It is an estimate and the app says so. The way of counting (rides plus waiting, average way, light cabins) follows the idea of ISO 25745-2. */

export const HOME_KG = 68;                                          // one person, as the lift rules of India count
/* eff = what of the electricity becomes lifting; start = Wh for one start, stop and one opening of the doors; idle = W of the control while nobody rides; bal = 0.5 with a counterweight that carries the cabin and half the load */
export const MACHINES = {
  gearless: { eff: .65, start: 1.2, idle: 60, bal: .5 },            // new, without gear, with a drive
  geared: { eff: .45, start: 2, idle: 60, bal: .5 },                // with gear and a drive
  old: { eff: .35, start: 5, idle: 40, bal: .5 },                   // with gear, two speeds, no drive
  hydro: { eff: .38, start: 1.5, idle: 40, bal: 0 }                 // oil: no counterweight, the pump lifts the cabin too
};
export const MACH = Object.keys(MACHINES);
/* lamp and fan in the cabin: LED that goes off when the cabin is empty, LED the whole day, old tubes and fan the whole day */
export const LIGHTS = { auto: { w: 45, on: 0 }, on: { w: 45, on: 1 }, tube: { w: 110, on: 1 } };
export const LAMP = Object.keys(LIGHTS);
export const EXTRA_W = 20;                                          // charger of the rescue battery and the camera
export const DAYS = 30, AWAKE = 16, AFTER = 5;                      // days in a month, hours in which people ride, minutes the light stays on after a ride
const G = 9.81, WH = 3600;

/* the mass that is really lifted when the cabin is empty */
const lifted = (kg, m) => m.bal ? m.bal * kg : 300 + .9 * kg;
/* how far one ride goes on average, as a part of the whole way */
export const way = stops => stops <= 2 ? 1 : stops === 3 ? .67 : .49;
/* kW of the motor: half the load at this speed, and the next size a factory makes */
export function motor(cap, speed = 1, machine = 'gearless') { const m = MACHINES[machine], kw = lifted(cap * HOME_KG, m) * G * speed / (m.eff + .1) / 1000; return [1.5, 2.2, 3.7, 5.5, 7.5, 11, 15, 18.5].find(s => s >= kw) || Math.ceil(kw); }

/* Wh for one ride */
export function ride(o) { const m = MACHINES[o.machine], h = (o.stops - 1) * (o.floor || 3), full = lifted(o.cap * HOME_KG, m) * G * h / m.eff / WH; return full / 2 * way(o.stops) * (m.bal ? .88 : 1.05) + m.start; }
/* hours a day in which the light is on because of the rides: rides come one after another, so five minutes after a ride another one may start */
export const lit = rides => AWAKE * (1 - Math.exp(-rides * AFTER / (AWAKE * 60)));
/* units (kWh) in one month. sleep = a control that goes to sleep when nobody rides takes about half */
export function units(o) {
  const l = LIGHTS[o.light], m = MACHINES[o.machine], n = v => v * DAYS / 1000;
  const rides = n(o.rides * ride(o)), light = n(l.w * (l.on ? 24 : lit(o.rides))), wait = n((m.idle * (o.sleep ? .5 : 1) + EXTRA_W) * 24); return { rides, light, wait, all: rides + light + wait };
}

/* what a unit costs. Homes: the more units on one meter, the dearer the next one. Read in the order of the electricity commission of 25 March 2026 (Case 75 of 2025), good from 1 April 2026.
   price = energy + 1.60 for the wires. fix = every month for one phase and for three phases. duty = tax on the whole. The people can write their own rates. */
export const RATES = {
  home: { slabs: [[100, 5.56], [300, 12.40], [500, 16.64], [Infinity, 19.13]], fix1: 130, fix3: 435, duty: 16 },
  shop: { slabs: [[Infinity, 10.11]], fix1: 540, fix3: 540, duty: 21 }
};
export const RATES_FROM = '2026-04-01';
/* rupees for so many units on one meter, with the monthly charge and the tax. own = one price for every unit, if the person knows it */
export function bill(n, meter, three, own = 0) {
  const r = RATES[meter]; let left = n, from = 0, a = 0; if (own) a = n * own; else for (const [to, p] of r.slabs) { const k = Math.min(left, to - from); if (k <= 0) break; a += k * p; left -= k; from = to; }
  return (a + (three ? r.fix3 : r.fix1)) * (100 + r.duty) / 100;
}
/* what the lift adds: the bill with it minus the bill without it. other = units already used on this meter, alone = the lift has a meter of its own, phase = it needs three phases and the house had one */
export function adds(o, n = units(o).all) {
  const m = o.meter === 'shop' ? 'shop' : 'home'; if (o.alone) return bill(n, m, true, o.own);
  return bill(o.other + n, m, !!o.phase || o.meter !== 'home', o.own) - bill(o.other, m, o.meter !== 'home', o.own);
}
/* everything the page shows */
export function month(o) { const u = units(o), rs = adds(o, u.all); return { u, rs, year: rs * 365 / DAYS, ride: rs / (o.rides * DAYS), flat: o.flats > 1 ? rs / o.flats : 0, unit: rs / u.all }; }
/* what would save money: each change alone, the best first. Only changes that this lift has not got */
export function savers(o) {
  const now = adds(o), out = []; const add = (k, c) => { const s = now - adds({ ...o, ...c }); if (s >= 5) out.push({ k, c, rs: s }); };
  if (o.light !== 'auto') add('light', { light: 'auto' }); if (!o.sleep) add('sleep', { sleep: true }); if (o.machine !== 'gearless') add('machine', { machine: 'gearless' });
  if (o.alone) { /* a meter of its own is not made dearer by the others */ } else if (o.meter === 'soc' && o.other + units(o).all > 300) add('alone', { alone: true });
  return out.sort((a, b) => b.rs - a.rs);
}
/* kilowatts of solar panels that make this much in a year: one kilowatt makes about 120 units a month here */
export const solar = n => Math.max(.1, Math.ceil(n / 120 * 10) / 10);
