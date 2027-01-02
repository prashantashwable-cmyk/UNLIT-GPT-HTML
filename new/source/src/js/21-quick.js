/* ===================================================================
   Fewer touches in the daily work. A good photo is used by itself; the camera opens where a photo is the next thing to do
   =================================================================== */
const USE_MS = 1300;
/* the photo stands on the screen for a moment with one button "Take it again". A dark, blurred or used photo, a video and a person's papers still ask */
{ const old = Cam.preview; Cam.preview = async function (o, resolve, dataUrl, isVideo) {
  if (isVideo || /^paper_/.test(o.tag || '')) return old.call(this, o, resolve, dataUrl, isVideo);
  const q = await photoQuality(dataUrl), hash0 = await sha256(dataUrl), same = similarEvidence(hash0, q.ah); if (q.dark || q.blur || same) return old.call(this, o, resolve, dataUrl, isVideo);
  const ov = $('#ov'); ov.innerHTML = `<div class="overlay cam" role="dialog" aria-modal="true"><img class="pv" src="${dataUrl}" alt=""><div class="n-usd"><b role="status">${ic('ok')}${t('n_used')}</b><i class="n-bar" aria-hidden="true"></i><button class="btn btn-big" data-x="again">🔁 ${t('n_again_p')}</button></div></div>`;
  let again = false; App.ovClose = () => { again = true; this.close(resolve, null); }; const b = ov.querySelector('[data-x="again"]');
  const made = this.make(o, dataUrl, isVideo, q, same, hash0), wait = new Promise(r => { const k = setTimeout(r, USE_MS); b.onclick = () => { again = true; clearTimeout(k); r(); this.start(o, resolve); }; });
  await wait; if (again) return; b.remove(); const m = await made; if (!again) this.close(resolve, m);
}; }
/* the photo was all this page asked for: the next page comes by itself. Saving stays a touch of its own */
{ const old = ACT.cam; ACT.cam = async (v, el) => {
  const k = el.dataset.k, had = W ? (getPath(W.ctx, k) || []).length : 0; await old(v, el);
  if (!W || (getPath(W.ctx, k) || []).length <= had || document.querySelector('main .btn-p[data-a="cam"]')) return;
  const st = visSteps(), i = st.findIndex(s => s.id === W.sid), s = st[i]; if (i < 0 || i === st.length - 1 || !s.check || s.check(W.ctx, W.pid ? S.projects[W.pid] : null)) return;
  if (W.id === 'sopstep' || !document.querySelector('main .in, main .tile, main .yn, main [data-a="sign"]')) await wizNext();
}; }
/* "Take photo" on a step, and a place to make ready: the camera opens at once. Closing it leaves the page with the other choices */
{ const old = ACT.clItem; ACT.clItem = async (v, el) => { const r = await old(v, el); if (W && ['sopstep', 'prepitem'].includes(W.id) && App.route.name === 'wiz' && document.querySelector('.foot [data-a="nCam"]')) await ACT.nCam(); return r; }; }
