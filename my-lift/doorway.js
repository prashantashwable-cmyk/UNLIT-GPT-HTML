/* doorway.js: the doors of a lift: how they open, what they are made of, how much glass is in them. Only rules and names, no page:
   the phone, the order server, the agreement, the drawings and the tests all read the same ones.
   The kinds are those of the government's own test form (Maharashtra lift rules of 28 October 2026): manual or auto, MS or SS, collapsible, swing, telescopic, COPOD.
   A door is five letters: way, metal, glass, colour, side.   cpn0l = centre opening, painted, no glass, the first colour, to the left. */

/* n = panels that slide to one side, both = to both sides, auto = by itself, never = shown, but not sold for a new lift.
   A collapsible gate: small hands and feet go through it, and the rules ask new lifts to follow IS 17900 (Part 1), which wants closed doors. */
export const WAY = { c: { auto: 1, n: 1, both: 1 }, t: { auto: 1, n: 2 }, h: { auto: 1, n: 3 }, q: { auto: 1, n: 2, both: 1 }, w: { n: 0 }, m: { n: 2 }, k: { n: 0, never: 1 } };
export const WAYS = Object.keys(WAY), METALS = ['p', 's', 'r', 'g'], GLASS = ['n', 's', 'h', 'f'];
/* the paints: RAL number, colour on the screen */
export const PAINT = [['1015', '#E8DBC0'], ['7035', '#CBD0CC'], ['9010', '#F4F1E8'], ['5010', '#0E4C82'], ['7016', '#3A4147'], ['8017', '#4B322C']];
export const STD = 'cpn0l';
export const sided = w => !WAY[w].both;
/* a door opened by hand always has glass: whoever pulls it must see that the cabin is there */
export const okDoor = s => { const m = /^([ctqhwm])([psrg])([nshf])([0-5])([lr])$/.exec(String(s)); return !!m && !(m[3] === 'n' && !WAY[m[1]].auto) && !(m[4] !== '0' && m[2] !== 'p') && !(m[5] === 'r' && !sided(m[1])); };
/* the nearest door that can be made */
export function fixDoor(s) { let [w, m, g, c, d] = String(s); if (!WAY[w] || WAY[w].never) w = 'c'; if (g === 'n' && !WAY[w].auto) g = 's'; if (m !== 'p') c = '0'; if (!sided(w)) d = 'l'; const q = [w, m, g, c, d].join(''); return okDoor(q) ? q : STD; }
export const doorOf = l => l && okDoor(l.door) ? l.door : STD;
/* the same door with one thing changed: i = 0 way, 1 metal, 2 glass, 3 colour, 4 side */
export const withDoor = (s, i, v) => { const q = [...s]; q[i] = v; return fixDoor(q.join('')); };

/* how much more (or less) this door costs on every floor than the usual one, out of the price book. A book from before the doors has no such part */
export function doorMore(part, s) { const d = part && part.door; return d ? (d.k[s[0]] || 0) + (d.f[s[1]] || 0) + (d.g[s[2]] || 0) : 0; }

/* the names that the drawings use, one for each way and side. The place in the list is the number in a link: only add at the end */
export const OPENS = { centre: 'cl', side: 'tl', three: 'hl', four: 'ql', swing: 'wl', hand: 'ml', sideR: 'tr', threeR: 'hr', swingR: 'wr', handR: 'mr' };
/* metal, glass and colour of a door for a drawing: three letters that stay possible when the way of opening changes */
export const wholeDoor = (open, fin) => OPENS[open][0] + fin + OPENS[open][1], finish = (open, fin) => fixDoor(wholeDoor(open, fin)).slice(1, 4);
export const openOf = s => Object.keys(OPENS).find(k => OPENS[k] === s[0] + s[4]) || 'centre';
/* short = without the side */
export const openWords = (k, lang, short) => { const [w, d] = OPENS[k]; return say(w, lang) + (short || !sided(w) ? '' : ', ' + say(d, lang)); };
/* the panels of a door, seen from the landing. a, b = where it stands when shut (0 to 1 of the clear width), lane = which one is behind which, go = how far it moves when the door is open */
export function panels(way, side = 'l') {
  const { n, both } = WAY[way]; if (!n) return [{ a: 0, b: 1, lane: 0, go: 0, turn: side === 'r' ? 1 : -1 }];
  const W = both ? .5 : 1, w = W / n, left = Array.from({ length: n }, (_, i) => ({ a: i * w, b: (i + 1) * w, lane: i, go: -(i + 1) * w })), flip = l => l.map(p => ({ ...p, a: 1 - p.b, b: 1 - p.a, go: -p.go }));
  return both ? [...left, ...flip(left).reverse()] : side === 'r' ? flip(left).reverse() : left;
}
/* room in the wall beside the clear opening, as a part of its width: [left, right] */
export function beside(way, side = 'l') { const { n, both } = WAY[way], w = n ? (both ? .5 : 1) / n : 0; return both ? [w, w] : side === 'r' ? [0, w] : [w, 0]; }

/* the words, [English, Hindi, Marathi] */
const IX = { en: 0, hi: 1, mr: 2 };
export const NAMES = {
  c: ['Centre opening', 'बीच से खुलने वाला', 'मधून उघडणारा'], t: ['Telescopic, 2 panels', 'टेलिस्कोपिक, 2 पल्ले', 'टेलिस्कोपिक, 2 झडपा'], h: ['Telescopic, 3 panels', 'टेलिस्कोपिक, 3 पल्ले', 'टेलिस्कोपिक, 3 झडपा'], q: ['Centre telescopic, 4 panels', 'बीच से टेलिस्कोपिक, 4 पल्ले', 'मधून टेलिस्कोपिक, 4 झडपा'],
  w: ['Swing door', 'स्विंग दरवाज़ा', 'स्विंग दरवाजा'], m: ['Hand telescopic, 2 panels', 'हाथ वाला टेलिस्कोपिक, 2 पल्ले', 'हाताचा टेलिस्कोपिक, 2 झडपा'], k: ['Collapsible gate', 'चैनल गेट (कोलैप्सिबल)', 'चॅनेल गेट (कोलॅप्सिबल)'],
  auto: ['opens by itself', 'अपने आप खुलता है', 'आपोआप उघडतो'], hand: ['opened by hand', 'हाथ से खुलता है', 'हाताने उघडतो'], l: ['to the left', 'बाईं ओर', 'डावीकडे'], r: ['to the right', 'दाईं ओर', 'उजवीकडे'],
  mp: ['MS, powder coated', 'MS, पाउडर कोटेड', 'MS, पावडर कोटेड'], ms: ['SS, brushed', 'SS, हेयरलाइन', 'SS, हेअरलाइन'], mr: ['SS, mirror', 'SS, मिरर', 'SS, मिरर'], mg: ['SS, gold', 'SS, गोल्ड', 'SS, गोल्ड'],
  gn: ['No glass', 'बिना काँच', 'काच नाही'], gs: ['Small vision', 'स्मॉल विज़न', 'स्मॉल व्हिजन'], gh: ['Half vision', 'हाफ़ विज़न', 'हाफ व्हिजन'], gf: ['Full vision', 'फ़ुल विज़न', 'फुल व्हिजन'],
  p0: ['Ivory', 'हाथीदाँत', 'हस्तिदंती'], p1: ['Light grey', 'हल्का ग्रे', 'फिकट राखाडी'], p2: ['White', 'सफ़ेद', 'पांढरा'], p3: ['Blue', 'नीला', 'निळा'], p4: ['Dark grey', 'गहरा ग्रे', 'गडद राखाडी'], p5: ['Brown', 'भूरा', 'तपकिरी']
};
export const say = (k, lang) => NAMES[k][IX[lang] ?? 0];
/* the parts of a door in words: way (with how it is opened and to which side), metal (with its colour), glass */
export function doorWords(s, lang) {
  const n = k => say(k, lang), [w, m, g, c, d] = s, by = n(WAY[w].auto ? 'auto' : 'hand');
  return { way: `${n(w)}, ${by}${sided(w) ? ', ' + n(d) : ''}`, name: n(w), by, metal: n('m' + m) + (m === 'p' ? `, ${n('p' + c)} RAL ${PAINT[+c][0]}` : ''), glass: n('g' + g) };
}
export const doorLine = (s, lang) => { const d = doorWords(s, lang); return `${d.way}. ${d.metal}. ${d.glass}.`; };
