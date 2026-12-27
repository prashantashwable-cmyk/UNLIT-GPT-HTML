/* paper.js: the agreement, in the customer's language. The phone shows it and the server makes the same text again from its own numbers:
   only when both are letter for letter the same does a signature count. So what was read is what was signed. */
import { price, stages, withGst, inr } from './engine.js';
import { doorOf, doorLine } from './doorway.js';
const IX = { en: 0, hi: 1, mr: 2 };
const T = {
  title: ['Agreement for one lift', 'एक लिफ्ट का करार', 'एका लिफ्टचा करार'],
  no: ['No. {i}, {d}', 'नं. {i}, {d}', 'क्र. {i}, {d}'],
  prac: ['PRACTICE PAPER. It binds nobody and no money is taken.', 'अभ्यास का काग़ज़। इससे कोई बंधता नहीं और पैसे नहीं लिए जाते।', 'सरावाचा कागद. याने कोणी बांधील नाही आणि पैसे घेतले जात नाहीत.'],
  sell: ['Seller: {s}', 'बेचने वाला: {s}', 'विक्रेता: {s}'], buy: ['Buyer: {n}, {a}', 'ख़रीदार: {n}, {a}', 'खरेदीदार: {n}, {a}'],
  firm: ['Checked, fitted and signed by the licensed lift contractor {f}, licence {l}.', 'जाँच, फिटिंग और सही: लाइसेंस वाले लिफ्ट ठेकेदार {f}, लाइसेंस {l}।', 'तपासणी, फिटिंग आणि सही: परवानाधारक लिफ्ट ठेकेदार {f}, परवाना {l}.'],
  h1: ['1. The lift', '1. लिफ्ट', '1. लिफ्ट'],
  t1: ['Ground floor and {n} floors, {c} people, {k} cabin, {s} doors, and a device that brings the cabin to a floor in a power cut.', 'ग्राउंड और {n} मंज़िलें, {c} लोग, {k} केबिन, {s} दरवाज़े, और बिजली जाने पर केबिन को मंज़िल तक लाने वाला यंत्र।', 'तळमजला आणि {n} मजले, {c} जण, {k} केबिन, {s} दरवाजे, आणि वीज गेल्यावर केबिन मजल्यावर आणणारं यंत्र.'],
  t1d: ['The doors: {d}', 'दरवाज़े: {d}', 'दरवाजे: {d}'], doors: ['The doors you chose', 'आपके चुने दरवाज़े', 'तुम्ही निवडलेले दरवाजे'],
  good: ['simple', 'सादी', 'साधी'], better: ['steel', 'स्टील', 'स्टील'], best: ['wood', 'लकड़ी', 'लाकडी'],
  h2: ['2. The price', '2. कीमत', '2. किंमत'], machine: ['Machine, rails and doors', 'मशीन, रेल और दरवाज़े', 'मशीन, रेल्स आणि दरवाजे'], cabin: ['Cabin finish', 'केबिन की सजावट', 'केबिनची सजावट'], rescue: ['Power-cut device', 'बिजली जाने पर बचाव यंत्र', 'वीज गेल्यावरचं बचाव यंत्र'], fit: ['Transport and fitting', 'ढुलाई और फिटिंग', 'वाहतूक आणि फिटिंग'],
  pit: ['Kit for a low pit', 'कम गहरे गड्ढे का किट', 'कमी खोल खड्ड्याचा किट'], head: ['Kit for a low top', 'कम ऊँची छत का किट', 'कमी उंच छताचा किट'], door: ['One more door', 'एक और दरवाज़ा', 'आणखी एक दरवाजा'], rail: ['Longer rail brackets', 'लंबे रेल ब्रैकेट', 'लांब रेल ब्रॅकेट'], cable: ['Longer power cable', 'लंबी बिजली की केबल', 'लांब वीज केबल'], access: ['Difficult way to the site', 'जगह तक पहुँचना मुश्किल', 'जागेपर्यंत पोहोचणं अवघड'],
  less: ['Price cut: {w}', 'छूट: {w}', 'सूट: {w}'], fast: ['signed early', 'जल्दी सही की', 'लवकर सही केली'], amc: ['with yearly service', 'साल की सर्विस के साथ', 'वर्षाच्या सर्व्हिससह'], two: ['second lift in the lane', 'गली में दूसरी लिफ्ट', 'गल्लीतली दुसरी लिफ्ट'],
  gst: ['GST {g}%', 'GST {g}%', 'GST {g}%'], total: ['Total', 'कुल', 'एकूण'], fixed: ['This price does not change after signing, unless you change the lift in writing.', 'सही के बाद यह कीमत नहीं बदलती, जब तक आप लिखकर लिफ्ट न बदलें।', 'सहीनंतर ही किंमत बदलत नाही, तुम्ही लिफ्ट लेखी बदलली नाही तर.'],
  h3: ['3. Paying', '3. पैसे', '3. पैसे'], p1: ['{a} before the rails come', '{a} रेल आने से पहले', '{a} रेल्स येण्यापूर्वी'], p2: ['{a} before the doors come', '{a} दरवाज़े आने से पहले', '{a} दरवाजे येण्यापूर्वी'], p3: ['{a} before the motor comes', '{a} मोटर आने से पहले', '{a} मोटर येण्यापूर्वी'], p4: ['{a} before you get the key', '{a} चाबी मिलने से पहले', '{a} किल्ली मिळण्यापूर्वी'],
  before: ['{a} was paid before this and comes off the first part.', '{a} पहले भर चुके हैं, यह पहले हिस्से से घटेगा।', '{a} आधीच भरले आहेत, ते पहिल्या हप्त्यातून कमी होतील.'], tok: ['{a} token now. It comes off the first part.', 'अभी {a} टोकन। यह पहले हिस्से से घटेगा।', 'आत्ता {a} टोकन. तो पहिल्या हप्त्यातून कमी होईल.'],
  perm: ['The first part is due only after the government has allowed this lift.', 'पहला हिस्सा तभी देना है जब सरकार ने इस लिफ्ट की इजाज़त दे दी हो।', 'पहिला हप्ता तेव्हाच भरायचा जेव्हा सरकारने या लिफ्टला परवानगी दिली असेल.'],
  h4: ['4. Not in the price', '4. इस कीमत में नहीं', '4. या किमतीत नाही'], t4: ['The shaft, the pit, the door frames and the power line. Your own builder makes them to our drawing.', 'शाफ़्ट, गड्ढा, दरवाज़े की चौखट और बिजली की लाइन। आपका ठेकेदार हमारे नक्शे से बनाएगा।', 'शाफ्ट, खड्डा, दरवाज्याच्या चौकटी आणि विजेची लाइन. तुमचा ठेकेदार आमच्या नकाशाप्रमाणे करेल.'],
  h5: ['5. The work', '5. काम', '5. काम'], t5: ['After the permission and the first part we plan about {d} working days of fitting. The lift runs only after the tests are passed and the lift licence has come.', 'इजाज़त और पहले हिस्से के बाद फिटिंग के लगभग {d} काम के दिन। लिफ्ट तभी चलेगी जब जाँच पूरी हो और लिफ्ट का लाइसेंस आ जाए।', 'परवानगी आणि पहिल्या हप्त्यानंतर फिटिंगसाठी साधारण {d} कामाचे दिवस. चाचण्या पूर्ण होऊन लिफ्टचा परवाना आल्यावरच लिफ्ट चालेल.'],
  h6: ['6. If you stop', '6. अगर आप रुकें', '6. तुम्ही थांबलात तर'], t6: ['You get back every part whose material is not fitted yet. The check fee and the token stay, for the visit, the drawings and the papers. If we cannot do the work, everything comes back.', 'जिस हिस्से का सामान अभी नहीं लगा, वह पूरा वापस मिलेगा। जाँच फ़ीस और टोकन नहीं लौटेंगे: वे विज़िट, नक्शे और काग़ज़ों के लिए हैं। अगर हम काम न कर पाएँ, तो सब कुछ वापस।', 'ज्या हप्त्याचं साहित्य अजून बसवलेलं नाही, तो पूर्ण परत मिळेल. तपासणी फी आणि टोकन परत मिळणार नाहीत: ते भेट, नकाशे आणि कागदपत्रांसाठी आहेत. आम्ही काम करू शकलो नाही, तर सगळं परत.'],
  h7: ['7. Warranty and service', '7. वारंटी और सर्विस', '7. वॉरंटी आणि सर्व्हिस'], t7: ['{w} months from the day of the key: we repair faults free of charge. Damage by water, misuse or the work of others is not included.', 'चाबी के दिन से {w} महीने: ख़राबी मुफ़्त ठीक करेंगे। पानी, ग़लत इस्तेमाल या दूसरों के काम से हुआ नुक़सान इसमें नहीं।', 'किल्ली मिळाल्यापासून {w} महिने: बिघाड मोफत दुरुस्त करू. पाणी, चुकीचा वापर किंवा इतरांच्या कामामुळे झालेलं नुकसान यात नाही.'],
  t7b: ['Yearly service: {v} visits for {a}, paid with the last part, for one year from the day of the key.', 'साल की सर्विस: {v} विज़िट, {a}, आख़िरी हिस्से के साथ, चाबी के दिन से एक साल।', 'वर्षाची सर्व्हिस: {v} भेटी, {a}, शेवटच्या हप्त्यासोबत, किल्ली मिळाल्यापासून एक वर्ष.'],
  h8: ['8. Complaints', '8. शिकायत', '8. तक्रार'], t8: ['{p}. We answer within 48 hours and settle it within one month.', '{p}। 48 घंटे में जवाब और एक महीने में हल।', '{p}. 48 तासांत उत्तर आणि एका महिन्यात निकाल.'], t8p: ['The help button on your order page', 'आपके ऑर्डर पेज का मदद बटन', 'तुमच्या ऑर्डर पानावरचं मदत बटण']
};
/* x = { id, name, addr, lift, extra, book, deals, before, firm: { name, lic }, seller: { name, care }, practice, at, days }.  Gives back lines: ['h1'|'h2'|'p'|'row', text, amount?] */
export function paper(x, lang) {
  const w = (k, v = {}) => T[k][IX[lang]].replace(/\{(\w+)\}/g, (_, n) => String(v[n])), out = [], add = (...a) => out.push(a), q = price(x.book, x.lift, x.deals, x.extra);
  const token = x.book.tokenWhen === 'sign' ? Math.min(x.book.token, q.total) : 0, st = stages(q.total, x.book.pay, x.before + token), [y, m, d] = new Date(x.at + 198e5).toISOString().slice(0, 10).split('-');
  add('h1', w('title')); add('p', w('no', { i: x.id, d: `${+d}.${+m}.${y}` })); if (x.practice) add('b', w('prac'));
  add('p', w('sell', { s: x.seller.name })); add('p', w('buy', { n: x.name, a: x.addr })); add('p', w('firm', { f: x.firm.name, l: x.firm.lic }));
  add('h2', w('h1')); add('p', w('t1', { n: x.lift.stops - 1, c: x.lift.cap, k: w(x.lift.cabin), s: x.lift.stops })); add('p', w('t1d', { d: doorLine(doorOf(x.lift), lang) }));
  add('h2', w('h2')); for (const [k, n] of q.rows) add('row', w(k), inr(n)); if (q.on.length) add('row', w('less', { w: q.on.map(k => w(k)).join(', ') }), inr(-q.step * q.on.length)); add('row', w('gst', { g: x.book.gst }), inr(q.gst)); add('sum', w('total'), inr(q.total)); add('p', w('fixed'));
  add('h2', w('h3')); if (x.before) add('p', w('before', { a: inr(x.before) })); if (token) add('p', w('tok', { a: inr(token) })); st.due.forEach((n, i) => add('p', w('p' + (i + 1), { a: inr(n) }))); add('p', w('perm'));
  add('h2', w('h4')); add('p', w('t4')); add('h2', w('h5')); add('p', w('t5', { d: x.days })); add('h2', w('h6')); add('p', w('t6'));
  add('h2', w('h7')); add('p', w('t7', { w: x.book.warranty })); if (x.deals.amc) add('p', w('t7b', { v: x.book.visits, a: inr(withGst(x.book.amc, x.book.gst)) }));
  add('h2', w('h8')); add('p', w('t8', { p: x.seller.care || w('t8p') })); return out;
}
/* what goes into the paper, out of the order as the customer sees it. amc = takes the yearly service */
export const paperFor = (v, amc) => ({ id: v.id, name: v.name, addr: v.addr, lift: v.lift, extra: v.extra, book: v.book, deals: { ...v.price.deals, amc: !!amc }, before: v.money.filter(m => m.got && !m.back).reduce((a, m) => a + (m.parts.fee || 0) + (m.parts.token || 0), 0), firm: v.firm, seller: v.seller, practice: v.practice, at: v.price.at, days: v.days });
export const paperText = (x, lang) => paper(x, lang).map(l => l.slice(1).join(': ')).join('\n');
/* the fingerprint of a text */
export async function print256(text) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join(''); }
/* the sentence about the licensed firm, the same on the quotation as in the agreement */
export const FIRM = T.firm;
export const ROWS = Object.fromEntries(['machine', 'doors', 'cabin', 'rescue', 'fit', 'pit', 'head', 'door', 'rail', 'cable', 'access'].map(k => [k, T[k]]));
