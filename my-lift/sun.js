/* sun.js: solar panels for the lift, and the inverter and battery that keep it running when the power goes. Only rules, no page: the tests run the same file.
   Where the numbers come from:
     sun       NASA POWER, hourly mean of the years 2001 to 2020 at 18.5 N, 73.9 E (Pune). Panels to the south, 15 degrees steep, 14% loss in dust, wires and shade, heat and inverter taken off
     bill      the order of the electricity commission of 25 March 2026 (Case 75 of 2025): a home sets a unit from its roof against a unit of any hour. What is left at the end of March is counted as nothing here
     help      guidelines of PM Surya Ghar for homes and for societies: Rs 30,000 for each of the first 2 kW, Rs 18,000 for the third; a society Rs 18,000 for each kW, at most 3 kW for each flat and 500 kW. Until 31 March 2027
     price     on the careful side: sellers in Pune asked about Rs 64,000 to 76,000 for each kW of 3 kW in 2026, and up to 85,000 for 1 kW at the end of 2025; the solar portal of Delhi says 60,000, and 55,000 above 5 kW. Here the first 5 kW count 75,000 each, more 60,000. The people can write their own
     inverter  the motor of the lift, its losses, and how much more it pulls when it starts */
import { MACHINES, LIGHTS, EXTRA_W, AWAKE, units, bill, ride, lit, motor } from './power.js';

export const MAKE = [132, 132, 152, 150, 150, 106, 86, 88, 105, 125, 124, 126];          // units that 1 kW of panels makes in January, February ...
export const YEAR = MAKE.reduce((a, b) => a + b, 0);
export const PANEL = .55, FEET = 100;                               // kW of one usual panel; square feet of roof for 1 kW, with room to walk and clean
export const AID_UNTIL = '2027-03-31';
export const MOST = 900;                                            // panels: about 500 kW, more is no question for a lift
const SIZES = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 125, 150, 200, 250, 300, 400, 500];
export const size = n => SIZES.find(s => s >= n - 1e-9) || Math.ceil(n / 100) * 100;
const HOURS_BY_DAY = .5;                                            // a shop: this part of its units is used while the sun shines, only that is counted

/* units a month: of the lift, of everything on the meter, and what the sun should pay */
export function uses(o) { const lift = units(o).all, all = lift + (o.alone ? 0 : o.other); return { lift, all, want: o.scope === 'all' ? all : lift }; }
/* kW of panels that make so many units a month, over the whole year */
export const kwFor = month => month * 12 / YEAR;
/* how many panels. pan = the person's own number, area = free roof in square feet (0 = enough) */
export function panels(o) {
  const need = Math.max(2, Math.min(MOST, Math.ceil(kwFor(uses(o).want) / PANEL - 1e-9))), roof = o.area ? Math.min(MOST, Math.max(1, Math.floor(o.area / (PANEL * FEET) + 1e-9))) : MOST, n = Math.min(o.pan || need, roof);
  return { need, roof, n, kw: n * PANEL, feet: Math.ceil(n * PANEL * FEET / 10) * 10, tight: roof < (o.pan || need) };
}
/* one year on this meter, April to March, as the bill counts it */
export function year(o, kw = panels(o).kw) {
  const m = o.meter === 'shop' ? 'shop' : 'home', three = o.meter !== 'home' || !!o.phase, all = uses(o).all, was = bill(all, m, three, o.own); let bank = 0, now = 0, made = 0; const months = [];
  for (let i = 0; i < 12; i++) {
    const k = (i + 3) % 12, sun = MAKE[k] * kw; made += sun; let pay;
    if (m === 'shop') pay = all - Math.min(sun, all * HOURS_BY_DAY); else { const have = bank + sun; pay = Math.max(0, all - have); bank = Math.max(0, have - all); }
    now += bill(pay, m, three, o.own); months.push({ m: k, sun, use: all, pay });
  }
  return { was: was * 12, now, save: was * 12 - now, made, left: bank, months };
}
/* rupees from the government. day = '2026-12-27' */
export function aid(o, kw, day) {
  if (!o.aid || day > AID_UNTIL || o.meter === 'shop') return 0;
  return Math.round(o.meter === 'soc' ? 18000 * Math.min(kw, 3 * o.flats, 500) : 30000 * Math.min(kw, 2) + 18000 * Math.min(Math.max(kw - 2, 0), 1));
}
export const usualPrice = kw => 75000 * Math.min(kw, 5) + 60000 * Math.max(kw - 5, 0);

/* when the power goes. START = how much more the motor pulls when it starts: with a drive a little, without one three times as much */
export const MORE = { no: { kw: 0, all: 0, once: 0 }, lamps: { kw: .5, all: .5, once: 0 }, pump: { kw: 1.6, all: .5, once: 1.1 } }, EXTRA = Object.keys(MORE);   // what else runs: nothing, lamps, camera and gate, or a pump of 1 HP too, for one hour in all. all = kW the whole time, once = units
export const START = { gearless: 1.5, geared: 1.8, old: 3, hydro: 3 }, HOLD = [0, 1, 2, 4, 8];
const EFF = .8, COS = .85, OUT = .93;                               // motor and drive, power factor (the same as on the power sheet), inverter
/* li = lithium, packs of 5.12 kWh (51.2 V, 100 Ah): 90% may be used, 1 kW for each kWh, half as much again for a start. tub = 12 V 150 Ah: about 0.8 kWh may be used, 0.4 kW from each, sets of four */
export const LI = 5.12, BATTERY = ['li', 'tub'];
export function cut(o) {
  const M = MACHINES[o.machine], kw = motor(o.cap, o.machine === 'hydro' ? .5 : 1, o.machine), run = kw / EFF / COS, start = run * START[o.machine], L = MORE[o.load], inv = size(start + L.kw / .9); if (!o.hrs) return { kw, run, start, inv, three: kw > 3 };
  const l = LIGHTS[o.light], rides = Math.max(2, Math.ceil(o.rides / AWAKE * o.hrs * 1.5)), stand = M.idle * (o.sleep ? .5 : 1) + EXTRA_W + L.all * 1000 + l.w * (l.on ? 1 : Math.min(1, lit(o.rides) / AWAKE * 1.5)), wh = stand * o.hrs + rides * ride(o) * 1.2 + L.once * 1000;
  const runs = kw / EFF + L.kw, starts = kw / EFF * START[o.machine] + L.kw, kwh = wh / 1000 / OUT;
  const n = o.bat === 'tub' ? Math.ceil(Math.max(kwh / .8, runs / OUT / .4) / 4 - 1e-9) * 4 : Math.max(1, Math.ceil(kwh / .9 / LI), Math.ceil(runs / OUT / LI), Math.ceil(starts / OUT / 1.5 / LI));
  const strong = n > (o.bat === 'tub' ? Math.ceil(kwh / .8 / 4 - 1e-9) * 4 : Math.max(1, Math.ceil(kwh / .9 / LI)));                // the start decides, not the hours
  return { kw, run, start, inv, three: kw > 3, rides, kwh, n, strong, hold: (o.bat === 'tub' ? n * .8 : n * LI * .9) / kwh * o.hrs };
}
/* everything the page shows. box = what a dealer asks for the hybrid inverter and the battery: there is no usual price for them, so nothing is counted until the person writes it */
export function plan(o, day) {
  const p = panels(o), y = year(o, p.kw), c = cut(o), cost = Math.round(o.rate ? p.kw * o.rate : usualPrice(p.kw)), help = Math.min(cost, aid(o, p.kw, day)), box = o.hrs ? o.box || 0 : 0, pay = cost - help + box, solar = size(p.kw * .9);
  return { p, y, c, cost, help, box, pay, back: y.save > 0 ? pay / y.save : Infinity, inverter: o.hrs ? Math.max(c.inv, solar) : solar };
}
