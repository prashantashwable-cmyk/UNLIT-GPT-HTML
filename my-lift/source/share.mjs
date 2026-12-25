/* share.mjs: makes everything a friend sees before opening a link, and the small pictures of the ideas on the first page.
     node my-lift/source/share.mjs            all
     node my-lift/source/share.mjs pages      only the folder pages (after a change of index.html)
   Each kind of link has its own folder with three languages: <folder>/ (Marathi), <folder>/hi/, <folder>/en/. WhatsApp reads the picture and the headline there.
   The pages are the app itself, with other addresses in front. SITE is where the app will stand: the picture needs its whole address. */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..') + '/', REPO = path.resolve(APP, '..') + '/';
const SITE = process.env.SITE || 'https://prashantashwable-cmyk.github.io/UNLIT-GPT-HTML/my-lift/', only = process.argv[2] || 'all';
const LANG = ['en', 'hi', 'mr'];
/* folder: headline, line below. [English, Hindi, Marathi] */
const HEAD = {
  a: [['Pull the lift up. See the price.', 'लिफ्ट ऊपर खींचिए। क़ीमत देखिए।', 'लिफ्ट वर ओढा. किंमत पहा.'], ['For your house or your society. No sign-up.', 'अपने घर या सोसायटी के लिए। साइन-अप नहीं।', 'घरासाठी आणि सोसायटीसाठी. नोंदणी नको.']],
  v: [['Should our society get a lift?', 'हमारी सोसायटी में लिफ्ट हो?', 'आपल्या सोसायटीला लिफ्ट हवी?'], ['Tap your window and vote. Your share is inside.', 'अपनी खिड़की दबाकर वोट दें। आपका हिस्सा अंदर है।', 'तुमची खिडकी दाबा, मत द्या. तुमचा वाटा आत आहे.']],
  s: [['Everest, climbed on our own stairs', 'अपनी ही सीढ़ियों से एवरेस्ट!', 'घराच्या जिन्यानेच एव्हरेस्ट!'], ['How high have you climbed? Four numbers show it.', 'आप कितना चढ़े? चार नंबर बता देंगे।', 'तुम्ही किती चढलात? चार आकड्यांत कळेल.']],
  f: [['A 15-second film: Mom climbs Everest', '15 सेकंड की फ़िल्म: मम्मी और एवरेस्ट', '15 सेकंदांची फिल्म: आई आणि एव्हरेस्ट'], ['Watch it, then make one of your own family.', 'देखिए, फिर अपने घर की बनाइए।', 'पहा, मग तुमच्या घरची बनवा.']],
  l: [['Our lift, and its price', 'हमारी लिफ्ट और उसकी क़ीमत', 'आपली लिफ्ट आणि तिची किंमत'], ['What do you say? See your own price in a minute.', 'क्या कहते हैं? अपनी क़ीमत एक मिनट में देखें।', 'काय वाटतं? तुमची किंमत एका मिनिटात पहा.']],
  p: [['A Puneri board for a building without a lift', 'बिना लिफ्ट की बिल्डिंग के लिए पुणेरी पाटी', 'लिफ्ट नसलेल्या इमारतीची पुणेरी पाटी'], ['Choose yours and send it.', 'अपनी चुनिए और भेजिए।', 'तुमची निवडा आणि पाठवा.']],
  q: [['Should the ground floor pay for the lift too?', 'क्या ग्राउंड फ़्लोर वाले भी लिफ्ट के पैसे दें?', 'तळमजल्यानेही लिफ्टचे पैसे द्यावेत का?'], ['Answer with one tap and see what others say.', 'एक टैप में जवाब दें, देखें बाकी क्या कहते हैं।', 'एका टॅपमध्ये उत्तर द्या, बाकीचे काय म्हणतात ते पहा.']],
  c: [['How many elephants have your stairs carried?', 'आपकी सीढ़ियों ने कितने हाथी उठाए?', 'तुमच्या जिन्याने किती हत्ती उचलले?'], ['Water cans, gas, shopping: count it.', 'पानी के कैन, गैस, थैले: गिनिए।', 'पाण्याचे कॅन, गॅस, पिशव्या: मोजा.']],
  h: [['A lift on our building?', 'हमारी बिल्डिंग पर लिफ्ट?', 'आपल्या इमारतीला लिफ्ट?'], ['Put one on a photo of your own building.', 'अपनी बिल्डिंग के फ़ोटो पर लगाकर देखें।', 'तुमच्या इमारतीच्या फोटोवर लावून पहा.']],
  m: [['Which cabin for our lift?', 'हमारी लिफ्ट की केबिन कौन सी?', 'आपल्या लिफ्टला कोणती कॅबिन?'], ['Choose one. The whole family votes.', 'एक चुनिए। पूरा परिवार वोट दे रहा है।', 'एक निवडा. सगळं घर मत देतंय.']],
  t: [['Our lift is going up', 'हमारी लिफ्ट बन रही है', 'आमची लिफ्ट तयार होतेय'], ['See which floor it has reached today.', 'देखिए आज कहाँ तक पहुँची।', 'आज कुठवर आली ते पहा.']],
  x: [['The page of this lift', 'इस लिफ्ट का पन्ना', 'या लिफ्टचं पान'], ['Who built it, who looks after it.', 'किसने लगाई, कौन देखभाल करता है।', 'कोणी बसवली, कोण काळजी घेतं.']],
  n: [['A lift is coming in our lane', 'हमारी गली में लिफ्ट आ रही है', 'आमच्या गल्लीत लिफ्ट येतेय'], ['A second one in the same lane costs less.', 'उसी गली में दूसरी लिफ्ट कम दाम में।', 'त्याच गल्लीत दुसरी लिफ्ट कमी किमतीत.']],
  e: [['Greetings from the lift', 'लिफ्ट की ओर से शुभकामनाएँ', 'लिफ्टकडून शुभेच्छा'], ['Send your own card.', 'अपना कार्ड भेजिए।', 'तुमचं कार्ड पाठवा.']],
  b: [['For builders: know it before you build', 'बिल्डर के लिए: बनाने से पहले जान लें', 'बिल्डरसाठी: बांधण्याआधीच कळेल'], ['One lift or two? Cost per flat? Free tools, no sign-up.', 'एक लिफ्ट या दो? हर घर का ख़र्च? मुफ़्त औज़ार।', 'एक लिफ्ट की दोन? प्रत्येक घराचा खर्च? मोफत साधनं.']],
  u: [['What does a lift cost in electricity?', 'लिफ्ट की बिजली कितने की?', 'लिफ्टची वीज कितीची?'], ['Work out yours: floors, rides, meter.', 'अपना हिसाब लगाइए: मंज़िलें, फेरियाँ, मीटर।', 'तुमचा हिशोब करा: मजले, फेऱ्या, मीटर.']],
  g: [['Which papers does a lift need?', 'लिफ्ट के लिए कौन से काग़ज़ चाहिए?', 'लिफ्टसाठी कोणते कागद लागतात?'], ['The list by law, and samples you can fill.', 'क़ानून के हिसाब से सूची, और भरने वाले नमूने।', 'कायद्याप्रमाणे यादी, आणि भरता येणारे नमुने.']],
  j: [['The lift on your site: your sheet', 'आपकी साइट की लिफ्ट: आपकी शीट', 'तुमच्या साइटवरची लिफ्ट: तुमची शीट'], ['Architect, engineer, RCC, electrician: each their own part.', 'आर्किटेक्ट, इंजीनियर, आरसीसी, इलेक्ट्रीशियन: सबका अपना हिस्सा।', 'आर्किटेक्ट, इंजिनिअर, आरसीसी, इलेक्ट्रिशियन: प्रत्येकाचा भाग.']],
  k: [['The lift quiz: 7 questions, one minute', 'लिफ्ट क्विज़: 7 सवाल, एक मिनट', 'लिफ्ट क्विझ: 7 प्रश्न, एक मिनिट'], ['How many will you get?', 'आपके कितने सही?', 'तुमचे किती बरोबर?']],
  z: [['How much electricity does a lift take?', 'लिफ्ट कितने की बिजली लेती है?', 'लिफ्ट कितीची वीज घेते?'], ['Guess first, then look. How close are you?', 'पहले अंदाज़ लगाइए, फिर देखिए। कितने क़रीब?', 'आधी अंदाज लावा, मग पहा. किती जवळ?']],
  d: [['Something is waiting for you in the lift', 'लिफ्ट में आपके लिए कुछ है', 'लिफ्टमध्ये तुमच्यासाठी काहीतरी आहे'], ['Press the button. The door opens.', 'बटन दबाइए। दरवाज़ा खुलेगा।', 'बटण दाबा. दार उघडेल.']]
};
/* what stands on the preview picture: a card, or a scene of its own */
const ART = { s: 'stairs', f: 'stairs', l: 'lift', p: 'paati', q: 'poll', c: 'carry', h: 'photo', t: 'floor', n: 'near', e: 'fest', b: 'rush' };
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function pages() {
  const src = fs.readFileSync(APP + 'index.html', 'utf8').replace(/\n<!-- link -->[\s\S]*?<!-- \/link -->/, ''); let n = 0;
  const make = (f, lang, up) => { const i = LANG.indexOf(lang), [h, d] = HEAD[f].map(x => x[i]), at = f === 'a' && !up ? '' : f + '/' + (lang === 'mr' ? '' : lang + '/'), pic = `${SITE}img/og/${f}_${lang}.jpg`;
    const tags = `\n<!-- link -->\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="${{ en: 'My Lift', hi: 'मेरी लिफ्ट', mr: 'माझी लिफ्ट' }[lang]}">\n<meta property="og:title" content="${esc(h)}">\n<meta property="og:description" content="${esc(d)}">\n<meta property="og:url" content="${SITE}${at}">\n<meta property="og:image" content="${pic}">\n<meta property="og:image:type" content="image/jpeg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="${esc(h)}">\n<meta property="og:locale" content="${lang}_IN">\n<meta name="twitter:card" content="summary_large_image">\n<!-- /link -->`;
    return src.replace(/(src|href)="(?!https?:|data:|#|\/)/g, '$1="' + up).replace('<html lang="mr">', `<html lang="${lang}">`).replace(/<title>[^<]*<\/title>/, `<title>${esc(h)}</title>`).replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(d)}">${tags}`); };
  fs.writeFileSync(APP + 'index.html', make('a', 'mr', '')); for (const f of Object.keys(HEAD)) for (const lang of ['mr', 'hi', 'en']) { const dir = APP + f + (lang === 'mr' ? '/' : '/' + lang + '/'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(dir + 'index.html', make(f, lang, lang === 'mr' ? '../' : '../../')); n++; }
  return n;
}

async function pictures() {
  const T = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2' };
  const srv = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]); if (p === '/my-lift/_t.html') { r.writeHead(200, { 'content-type': T.html }); return r.end('<!DOCTYPE html><link rel="stylesheet" href="look.css"><body><main id="app"></main></body>'); } const f = path.join(REPO, p); if (!f.startsWith(REPO) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}/my-lift/`;
  const { chromium } = createRequire(REPO)('playwright'), b = await chromium.launch(); fs.mkdirSync(APP + 'img/og', { recursive: true }); let bytes = [0, 0];
  await Promise.all(LANG.map(async lang => {
    const p = await b.newPage(); p.on('pageerror', e => { throw e; }); await p.goto(base + '_t.html');
    const out = await p.evaluate(async ([lang, HEAD, ART, i]) => {
      const u = await import('./ui.js'); u.setLang(lang); const c = await import('./cards.js'), st = await import('./state.js'), v = await import('./canvas.js'), sg = await import('./stage.js'); await Promise.all(['./builder.js', './papers.js', './photo.js', './film.js', './bill.js', './plans.js', './docs.js', './team.js', './fun.js'].map(f => import(f)));
      const rules = await import('./owner/rules.js'), cost = await import('/server/orders/costs.mjs'); st.S.shop = { practice: false, book: rules.book(cost.SAMPLE) }; const { got, ready, put, rr, grad, plate, stand, shade, house, W, NAVY, GOLD } = { ...v, ...c }, out = { og: {}, tile: {} };
      const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), part = (s, w, h, type, q, x = 0, y = 0, sw = s.width, sh = s.height) => { const d = cv(w, h), g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, x, y, sw, sh, 0, 0, w, h); return d.toDataURL(type, q); };
      const K = c.KIND, card = async (k, o, tall) => { const q = o || K[k].def(); await ready(K[k].names(q), '₹0A'); const d = cv(1, 1); c.drawCard(d, k, q, tall); return d; };
      const bare = async (k, o) => { const q = o || K[k].def(); await ready(K[k].names(q), '₹0A'); const d = cv(1080, 1350); K[k].draw(d.getContext('2d'), { tall: false, H: 1350, t: 48, b: 1350 }, q); return d; };       // a card without its footer
      const door = async (k, l1, at) => { await ready(sg.doorPics(k), '₹0A'); const d = cv(sg.VW, sg.VH); sg.doorScene(d.getContext('2d'), at, { k, h: u.t('dh_' + k), l1, l2: u.t('ds_' + k) }, at); return d; };
      const PEOPLE = ['y1', 'dark', 'y2', 'y3', 'y4', 'dark', 'ask', 'y5', 'y1', 'y2', 'dark', 'y3'];
      async function windows(w, h) { await ready([...new Set(PEOPLE.map(x => 'f_' + x)), 'hroof'], '₹0A'); const d = cv(w, h), g = d.getContext('2d'); g.fillStyle = grad(g, 0, h, '#0F356B', '#1D5CA8'); g.fillRect(0, 0, w, h); const cols = 3, fw = w * .86 / cols, fh = fw * 276 / 300, x0 = w * .07, y0 = h - fh * 4 - h * .03; g.fillStyle = '#FFFDF7'; g.fillRect(x0 - 16, y0 - 34, w * .86 + 32, h); g.fillStyle = '#E9D3B2'; g.fillRect(x0 - 30, y0 - 46, w * .86 + 60, 18); PEOPLE.forEach((n, i) => g.drawImage(got['f_' + n], x0 + (i % cols) * fw + 5, y0 + Math.floor(i / cols) * fh + 5, fw - 10, fh - 10)); return d; }
      async function cabins(w, h) { await ready(['c_good', 'c_better', 'c_best'], '₹0A'); const d = cv(w, h), g = d.getContext('2d'); g.fillStyle = '#FFFDF7'; g.fillRect(0, 0, w, h); ['good', 'better', 'best'].forEach((n, i) => { const im = got['c_' + n], ih = h / 3; const k = Math.max((w - 24) / im.width, (ih - 16) / im.height), sw = (w - 24) / k, sh = (ih - 16) / k; g.save(); g.beginPath(); g.roundRect(12, i * ih + 8, w - 24, ih - 16, 26); g.clip(); g.drawImage(im, (im.width - sw) / 2, (im.height - sh) * .42, sw, sh, 12, i * ih + 8, w - 24, ih - 16); g.restore(); }); return d; }
      const BILL = { stops: 5, cap: 6, machine: 'gearless', rides: 100, light: 'auto', sleep: 0, meter: 'soc', other: 300, flats: 16, alone: 0, phase: 0, own: 0 };
      async function sheets(w, h) { await ready([], '₹0A'); const d = cv(w, h), g = d.getContext('2d'); g.fillStyle = grad(g, 0, h, '#1D5CA8', '#0F356B'); g.fillRect(0, 0, w, h); for (const [k, o, x, y, a, z] of [['plan', K.plan.def(), .60, .46, .07, .74], ['form', { ...K.form.read(`a.${lang === 'en' ? 0 : 1}.0.1`), l: lang === 'en' ? 0 : 1 }, .44, .53, -.05, .8]]) { const q = cv(1, 1); c.drawCard(q, k, o); const W2 = w * z, H2 = W2 * q.height / q.width; g.save(); g.translate(w * x, h * y); g.rotate(a); g.shadowColor = 'rgba(0,10,30,.55)'; g.shadowBlur = 30; g.shadowOffsetY = 14; g.drawImage(q, -W2 / 2, -H2 / 2, W2, H2); g.restore(); } return d; }
      async function cabin() { await ready(['c_best'], '₹0A'); const d = cv(864, 1080), g = d.getContext('2d'); g.drawImage(got.c_best, 188, 0, 643, 804, 0, 0, 864, 1080); return d; }
      async function home(w, h) { const names = ['h0', 'h1', 'h2', 'h3', 'hroof', 'hfoot', 'hills', 'cab6']; await ready(names, '₹0A'); const d = cv(w, h), g = d.getContext('2d'); g.fillStyle = grad(g, 0, h, '#58B2F1', '#A6D9FB', '#FFEFD6'); g.fillRect(0, 0, w, h); g.drawImage(got.hills, -w * .3, h - w * .42, w * 1.6, w * .53); c.house(g, w * .1, h - 14, w * .228, [0, 1, 2, 3], 3, 'cab6'); return d; }
      for (const f of Object.keys(HEAD)) {
        const s = f === 'v' ? await windows(864, 1080) : f === 'm' ? await cabins(864, 1080) : f === 'a' ? await home(864, 1080) : f === 'd' ? await door('house', '', -1) : f === 'x' ? await cabin() : f === 'g' ? await sheets(864, 1080) : f === 'u' ? await card('bill', BILL) : f === 'j' ? await card('job', { ...K.job.def(), r: 'civ' }) : f === 'k' ? await card('quiz', { q: 'site', s: 6 }) : f === 'z' ? await card('guess', { g: 0, stops: 4, cap: 6, rides: 30 }) : f === 'e' ? await card('fest', { k: 'diw' }) : await card(ART[f]);
        const d = cv(1200, 630), g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = grad(g, 0, 630, '#123F7E', NAVY); g.fillRect(0, 0, 1200, 630); g.fillStyle = 'rgba(255,255,255,.05)'; for (let q = 0; q < 6; q++) { g.beginPath(); g.arc(930, 330, 260 + q * 90, 0, 7); g.fill(); }
        const ph = f === 'd' ? 640 : 556, isCard = s.width === 1080, sy = 0, sh = isCard ? 1350 - 236 : f === 'd' ? 1060 : s.height, sw = f === 'd' ? 690 : s.width, sx = (s.width - sw) / 2, pw = Math.min(520, ph * sw / sh); g.save(); g.translate(1200 - pw / 2 - 52, 322); g.rotate(.028); g.shadowColor = 'rgba(0,8,26,.6)'; g.shadowBlur = 44; g.shadowOffsetY = 20; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-pw / 2 - 12, -ph / 2 - 12, pw + 24, ph + 24, 30); g.fill(); g.shadowColor = 'transparent'; g.beginPath(); g.roundRect(-pw / 2, -ph / 2, pw, ph, 20); g.clip(); g.drawImage(s, sx, sy, sw, sh, -pw / 2, -ph / 2, pw, ph); g.restore();
        const room = 1200 - pw - 52 - 40 - 56; const y = put(g, HEAD[f][0][i], 56, 96, { s: 84, w: 800, max: room, lines: 3, c: '#fff', lh: 1.13, min: 44 }).y; put(g, HEAD[f][1][i], 56, y + 14, { s: 36, w: 600, max: room, lines: 2, c: '#FFD36B', lh: 1.24, min: 26 }); g.drawImage(got.icon, 56, 512, 70, 70); g.font = v.F(38, 760); g.fillStyle = '#fff'; g.fillText(u.t('app'), 142, 560);
        let q = .84, url; do { url = d.toDataURL('image/jpeg', q); q -= .06; } while (url.length > 110000 && q > .5); out.og[f] = url;
      }
      const TW = 288, TH = 360;
      for (const k of ['stairs', 'photo', 'paati', 'carry', 'ride', 'button', 'draw', 'farewell', 'poll']) out.tile[k] = part(await bare(k), TW, TH, 'image/webp', .8);
      for (const o of (await import('./fest.js')).FEST) out.tile['fest_' + o.k] = part(await bare('fest', { k: o.k }), TW, TH, 'image/webp', .8);
      out.tile.guess = part(await bare('guess', { g: 8000, stops: 4, cap: 6, rides: 30 }), TW, TH, 'image/webp', .8); out.tile.quiz = part(await bare('quiz', { q: 'home', s: 6 }), TW, TH, 'image/webp', .8);
      out.tile.bill = part(await bare('bill', BILL), TW, TH, 'image/webp', .8);
      out.tile.vote = part(await windows(864, 1080), TW, TH, 'image/webp', .8); out.tile.fam = part(await cabins(864, 1080), TW, TH, 'image/webp', .8); { const s = await door('house', '', 9), h = s.width * 1.25; out.tile.door = part(s, TW, TH, 'image/webp', .8, 0, s.height * .17, s.width, h); }
      { const f = await import('./film.js'), fr = await f.testFrame('stairs', { who: 'aai', floor: 3, trips: 4, years: 15 }), d = cv(sg.VW, sg.VH), g = d.getContext('2d'); fr(g, 3.1); const y = 250, h = 900; g.fillStyle = 'rgba(255,194,61,.95)'; g.beginPath(); g.arc(360, y + h / 2, 84, 0, 7); g.fill(); g.fillStyle = '#1B1400'; g.beginPath(); g.moveTo(334, y + h / 2 - 44); g.lineTo(404, y + h / 2); g.lineTo(334, y + h / 2 + 44); g.fill(); out.tile.film = part(d, TW, TH, 'image/webp', .8, 0, y, 720, h); }
      return out;
    }, [lang, HEAD, ART, LANG.indexOf(lang)]);
    const save = (f, url) => { const d = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(f, d); return d.length; };
    for (const f in out.og) bytes[0] = Math.max(bytes[0], save(`${APP}img/og/${f}_${lang}.jpg`, out.og[f])); for (const k in out.tile) bytes[1] = Math.max(bytes[1], save(`${APP}img/i_${k}_${lang}.webp`, out.tile[k])); await p.close();
  }));
  await b.close(); srv.close(); return bytes;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { console.log('pages', pages()); if (only !== 'pages') console.log('biggest preview and tile in bytes', await pictures()); }
