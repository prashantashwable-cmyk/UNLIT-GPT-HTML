/* steps.js: how far people come, counted without knowing who: opened, changed the floors, pressed WhatsApp, left a number.
   One phone counts once a day for each step. Nothing but the name of the step goes out. What was done before the server answered is told when it has. */
import { mem, keep, dayOf, DEMO } from './ui.js';
import { S } from './state.js';
import { hit } from './net.js';
const late = [];
export function step(k) {
  if (DEMO) return; const d = dayOf(Date.now()), l = mem.steps && mem.steps.d === d ? mem.steps.l : []; if (l.includes(k)) return;
  keep({ steps: { d, l: [...l, k] } }); late.push(k); counted();
}
/* a server that is older than this page does not know the steps: then nothing is sent */
export function counted() { if (!S.shop) return; for (const s of late.splice(0)) if (S.shop.steps) hit('step', { s }); }
