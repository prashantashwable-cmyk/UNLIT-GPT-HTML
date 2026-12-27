/* pdf.js: puts finished A4 pictures into one PDF file, on the phone, without any library. Every page can be tapped at its foot: it opens the address on the sheet. */
const A4W = 595.28, A4H = 841.89;
export async function pdf(pics, url, name) {
  const enc = new TextEncoder(), parts = [], at = [0]; let n = 0; const add = b => { const u = typeof b === 'string' ? enc.encode(b) : b; parts.push(u); n += u.length; }, obj = (i, ...b) => { at[i] = n; add(`${i} 0 obj\n`); b.forEach(add); add('\nendobj\n'); };
  add('%PDF-1.4\n'); add(new Uint8Array([37, 226, 227, 207, 211, 10])); const k = i => 3 + i * 4, safe = url.replace(/[\\()]/g, '\\$&');
  obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${pics.length}/Kids[${pics.map((p, i) => k(i) + ' 0 R').join(' ')}]>>`);
  for (let i = 0; i < pics.length; i++) {
    const d = new Uint8Array(await pics[i].arrayBuffer()), [w, h] = sizeOf(d), c = `q ${A4W} 0 0 ${A4H} 0 0 cm /I Do Q`;
    obj(k(i), `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${A4W} ${A4H}]/Resources<</XObject<</I ${k(i) + 1} 0 R>>>>/Contents ${k(i) + 2} 0 R/Annots[${k(i) + 3} 0 R]>>`);
    obj(k(i) + 1, `<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${d.length}>>\nstream\n`, d, '\nendstream');
    obj(k(i) + 2, `<</Length ${c.length}>>\nstream\n${c}\nendstream`); obj(k(i) + 3, `<</Type/Annot/Subtype/Link/Rect[20 12 575 88]/Border[0 0 0]/A<</S/URI/URI(${safe})>>>>`);
  }
  obj(k(pics.length), `<</Title(${name.replace(/\.pdf$/, '')})/Author(ALL INDIA ELEVATORS COMPANY, AIEC)/Creator(AIEC My Lift)>>`);
  const x = n, all = at.length; add(`xref\n0 ${all}\n0000000000 65535 f \n${at.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${all}/Root 1 0 R/Info ${k(pics.length)} 0 R>>\nstartxref\n${x}\n%%EOF\n`);
  return new File(parts, name, { type: 'application/pdf' });
}
/* width and height stand inside the picture file itself */
function sizeOf(d) { for (let i = 2; i < d.length;) { const m = d[i + 1], l = d[i + 2] * 256 + d[i + 3]; if (m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) return [d[i + 7] * 256 + d[i + 8], d[i + 5] * 256 + d[i + 6]]; i += 2 + l; } throw new Error('jpeg'); }
