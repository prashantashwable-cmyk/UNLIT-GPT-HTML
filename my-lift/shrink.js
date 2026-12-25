/* shrink.js: a photo becomes small enough for a weak network: at most 1280 points wide and a JPEG under 230 KB. What else stands in the file (place, time, phone) is left behind. */
const bad = () => Object.assign(new Error('pic'), { code: 'pic' });
async function open(f) {
  try { return await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch { /* some phones cannot do it that way */ }
  const u = URL.createObjectURL(f); try { return await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(bad()); i.src = u; }); } finally { setTimeout(() => URL.revokeObjectURL(u), 4000); }
}
export async function shrink(f, max = 1280) {
  const i = f instanceof HTMLCanvasElement ? f : await open(f); let k = Math.min(1, max / Math.max(i.width, i.height));
  for (let n = 0; n < 9; n++, k *= .78) {
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
    for (const q of [.82, .7, .56]) { const d = c.toDataURL('image/jpeg', q); if (d.length <= 300000 && d.startsWith('data:image/jpeg')) return d; }
  }
  throw bad();
}
/* asks for photos: the camera or the gallery, as the phone offers */
export const choose = many => new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = !!many; i.className = 'sr'; i.onchange = () => { ok([...i.files]); i.remove(); }; i.oncancel = () => { ok([]); i.remove(); }; document.body.append(i); i.click(); });
