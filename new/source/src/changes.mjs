/* Changes inside the app's own text: [old, new, how many times it must be found]. Everything else is a layer on top. */
export default [
  /* the new look starts at 75% like the current app, and remembers its own size: the current app keeps the size people chose there */
  ['Math.round(+App.set.scale || SCALE_DEFAULT)', 'Math.round(+App.set.scaleNew || SCALE_DEFAULT)', 1],
  ['function setScale(z) { App.set.scale = Math', 'function setScale(z) { App.set.scaleNew = Math', 1],
  ["if (el.id === 'f_scale') { App.set.scale = +el.value;", "if (el.id === 'f_scale') { App.set.scaleNew = +el.value;", 1],
  /* a person who came in with the office's own link may work in the browser; the app can be put on the home screen later */
  ['&& !App.set.devNoInstallGate && !App.set.installSeen;', '&& !App.set.devNoInstallGate && !App.set.installSeen && !App.set.nLink;', 1],
  /* the one joining link: #w=... */
  ["  else if (App.qr) go('qr', {}, { replace: true });", "  else if (window.nWork && nWork(location.hash)) { /* the link chose the first page */ }\n  else if (App.qr) go('qr', {}, { replace: true });", 1],
  /* the new look lives in its own folder, so not one file of the current app changes: links open that folder, the server address is read one folder up */
  [": 'https://prashantashwable-cmyk.github.io/UNLIT-GPT-HTML/')(String(location.href));", ": 'https://prashantashwable-cmyk.github.io/UNLIT-GPT-HTML/new/')(String(location.href));", 1],
  ["fetch('server.json', { cache: 'no-store' })", "fetch(/\\/new\\/[^/]*$/.test(location.pathname) ? '../server.json' : 'server.json', { cache: 'no-store' })", 1],
  /* the colour around the page, the small sign in the browser and the first moment while the page loads */
  ['<meta name="theme-color" content="#23262f">', '<meta name="theme-color" content="#FBC94B">\n<link rel="apple-touch-icon" href="icon-192.png">', 1],
  ["%3Crect width='64' height='64' rx='14' fill='%2323262f'/%3E%3Crect x='19' y='12' width='26' height='40' rx='3' fill='none' stroke='%23c9a227'", "%3Crect width='64' height='64' rx='14' fill='%230A2142'/%3E%3Crect x='19' y='12' width='26' height='40' rx='3' fill='none' stroke='%23FFC23D'", 1],
  /* a mark on the live map shows the floor of the job, like the signs everywhere else */
  ["? 'done' : ''}\">${STAGES[P.stage][1]}</span>`, iconSize: [36, 36], iconAnchor: [18, 18] });\n      Lf.marker", "? 'done' : ''}\">${P.stage === 'lost' ? '–' : P.done ? 7 : Math.min(7, STAGES[P.stage][0] + 1)}</span>`, iconSize: [36, 36], iconAnchor: [18, 23] });\n      Lf.marker", 1],
  /* no pin stands under the zoom buttons or the edge */
  ["m.fitBounds(pts, { padding: [30, 30], maxZoom: 16 })", "m.fitBounds(pts, { paddingTopLeft: [46, 46], paddingBottomRight: [28, 30], maxZoom: 16 }), (() => { const q = pts.map(x => m.latLngToContainerPoint(x)), c = q.filter(x => x.x < 80 && x.y < 128), r = m.getSize().x - Math.max(...q.map(x => x.x)) - 20; if (c.length && r > 0) m.panBy([-Math.min(r, 80 - Math.min(...c.map(x => x.x))), 0], { animate: false }); })()", 1],
  /* the red line "Not saved" is drawn by the new look, also when it comes up in the middle of a page */
  ['const errBar = () => App.lastErr', 'let errBar = () => App.lastErr', 1],
  /* shared links open the new look */
  ["const shareLink = u => APP_URL + 'AIEC-Elevator-OS.html'", "const shareLink = u => APP_URL + ''", 1],
  /* no wait before the first page */
  ['quick ? 300 : 1900', '0', 1],
  /* the agreement gets five plain lines above its full text */
  ['const contractText = () =>', 'let contractText = () =>', 1],
  /* what WhatsApp shows under the link: a picture and one line, the same for a person who wants a lift and one who wants work */
  ['<title>AIEC Elevator OS</title>', '<title>AIEC Elevator OS</title>\n<meta property="og:type" content="website">\n<meta property="og:title" content="AIEC - लिफ्ट हवी? काम हवे?">\n<meta property="og:description" content="नाव आणि नंबर द्या. आम्ही फोन करतो. Want a lift? Want work? We call you.">\n<meta property="og:image" content="https://prashantashwable-cmyk.github.io/UNLIT-GPT-HTML/new/share.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">', 1],
];
