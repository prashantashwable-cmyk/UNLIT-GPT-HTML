/* size.js: how big the app stands on this screen: 30 to 120 of 100, or "fit"; 100 until somebody moves the slider, because below that the small letters cannot be read on a phone. It runs in the head, before anything is drawn, so a page never jumps.
   Two ways. On a phone the page itself gets another width (the viewport), so words, pictures and the finger stay exact. A computer has no such thing: there the whole page is zoomed.
   Whether a phone did what it was asked is measured, not guessed; if not, the second way takes over.
   --z = the zoom, for heights that are counted from the screen; data-cols = how many cards stand side by side. */
(() => {
  const root = document.documentElement, meta = document.querySelector('meta[name=viewport]'), PLAIN = meta && meta.content, LOW = 30, HIGH = 120, FIRST = 100, framed = window.parent !== window, clean = v => v === 'fit' ? v : Math.max(LOW, Math.min(HIGH, Math.round(+v / 5) * 5)) || FIRST;
  let kept = FIRST; try { kept = clean((JSON.parse(localStorage.getItem('mylift') || '{}') || {}).size || FIRST); } catch { /* a private window: always the first size */ }
  let bad = false; try { bad = !!sessionStorage.getItem('mylift-zoom'); } catch { /* measured again */ }
  let mode = meta && !bad && matchMedia('(pointer:coarse)').matches ? 'page' : 'zoom', want = framed ? 100 : kept, now = 100, timer = 0;
  /* the width of the screen as it is at 100 */
  const base = () => mode === 'page' ? root.clientWidth * now / 100 : window.innerWidth;
  /* on phones of every size this gives about the width that the pages were drawn for */
  const auto = w => w < 760 ? Math.max(85, Math.min(HIGH, Math.round(w / 390 * 20) * 5)) : w > 1640 ? Math.min(HIGH, Math.round(w / 1640 * 20) * 5) : 100;
  const cols = w => w >= 1660 ? 4 : w >= 1180 ? 3 : w >= 740 ? 2 : 1;
  const zoom = (s, z) => { root.style.zoom = z === 1 ? '' : z; root.style.setProperty('--z', z); };
  /* the page must have got its width, and the person must see all of that width */
  const obeys = (s, w) => Math.abs(root.clientWidth * s / 100 / w - 1) < .06 && (!window.visualViewport || Math.abs(visualViewport.width / root.clientWidth - 1) < .06);
  function put(s, w) {
    const old = now; now = s; root.dataset.cols = cols(w / s * 100);
    if (mode === 'page') { if (s !== old) meta.content = s === 100 ? PLAIN : `initial-scale=${s / 100},minimum-scale=${s / 100},viewport-fit=cover`; clearTimeout(timer); if (s !== 100) timer = setTimeout(() => { if (obeys(s, w)) return; meta.content = PLAIN; mode = 'zoom'; try { sessionStorage.setItem('mylift-zoom', '1'); } catch { /* then every page finds it out itself */ } zoom(s, s / 100); dispatchEvent(new Event('resize')); }, 350); }
    else zoom(s, s / 100);
  }
  const size = () => want === 'fit' ? auto(base()) : want;
  put(size(), base());
  window.SIZE = {
    LOW, HIGH, off: framed, get now() { return now; }, get want() { return want; }, get small() { return now < 70; }, get zoom() { return mode === 'zoom' ? now / 100 : 1; }, auto: () => auto(base()),
    set(v) { want = clean(v); const w = base(); put(size(), w); if (mode === 'zoom') dispatchEvent(new Event('resize')); return want; },
    /* while the finger is on the slider only the page under it is made smaller or bigger; nothing: the end of it */
    try(v, el) { el.style.zoom = v ? v / now : ''; if (v) el.style.setProperty('--z', (mode === 'zoom' ? now / 100 : 1) * v / now); else el.style.removeProperty('--z'); root.dataset.cols = cols(base() / (v || now) * 100); dispatchEvent(new Event('resize')); }
  };
  /* the phone was turned, or the window made wider. The height does not count: a keyboard is no other screen */
  let w = base(); addEventListener('resize', () => { const n = base(); if (Math.abs(n - w) < 3 || framed) return; w = n; put(size(), n); });
})();
