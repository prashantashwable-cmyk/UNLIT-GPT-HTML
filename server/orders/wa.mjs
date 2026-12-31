/* wa.mjs: WhatsApp messages that go to customers by themselves, through Meta's own service (WhatsApp Business Platform, Cloud API).
   Keys come from the server's settings, never from a page: WA_TOKEN, WA_PHONE_ID, WA_ACCOUNT_ID, WA_SECRET (app secret), WA_VERIFY (a word of one's own). README.md says where each is found.
   This file only talks to Meta and checks what Meta sends. Who may get a message, and when, stands in core.mjs. */
import { KINDS, LANGS, NAME, forMeta, values } from '../../my-lift/wa-texts.js';
import { same } from './pay.mjs';
export const NEED = { token: 'WA_TOKEN', phone: 'WA_PHONE_ID', account: 'WA_ACCOUNT_ID', secret: 'WA_SECRET', verify: 'WA_VERIFY' };
export const waKeys = get => ({ ...Object.fromEntries(Object.entries(NEED).map(([k, n]) => [k, String(get(n) || '').trim()])), version: String(get('WA_VERSION') || '').trim() });
/* all five, because each text says "reply STOP", and only the last two let us hear it */
export const missing = w => Object.keys(NEED).filter(k => !(w && w[k])).map(k => NEED[k]);

async function meta(x, path, body) {
  const w = x.env.wa, v = /^v\d{1,3}\.\d$/.test(w.version || '') ? w.version : 'v26.0'; let r, j;
  try { r = await (x.env.net || fetch)(`https://graph.facebook.com/${v}/${path}`, { method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + w.token, ...(body ? { 'content-type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(12000) }); j = await r.json(); } catch { return { err: 'no answer from WhatsApp' }; }
  if (r.ok && !(j && j.error)) return { j }; const e = j && j.error || {}; return { err: `${e.code || r.status}: ${String(e.error_data && e.error_data.details || e.message || 'refused')}`.replaceAll(w.token, '***').slice(0, 220) };
}
/* one message. tag comes back with each news about it, so nothing has to be searched */
export async function send(x, k, q, tel, tag) {
  const r = await meta(x, `${encodeURIComponent(x.env.wa.phone)}/messages`, { messaging_product: 'whatsapp', recipient_type: 'individual', to: '91' + q.phone, type: 'template', template: { name: NAME(k), language: { code: LANGS.includes(q.lang) ? q.lang : 'en' }, components: [{ type: 'body', parameters: values(k, q, tel).map(text => ({ type: 'text', text })) }] }, biz_opaque_callback_data: tag });
  if (r.err) return r; const m = r.j.messages && r.j.messages[0], c = r.j.contacts && r.j.contacts[0]; return m && m.id ? { id: m.id, uid: String(c && c.user_id || '').slice(0, 200) } : { err: 'no answer from WhatsApp' };
}
/* hands in the texts that Meta does not have yet, says how far each is, and asks Meta to send us what customers answer */
export async function texts(x) {
  const w = encodeURIComponent(x.env.wa.account), all = {}, look = async () => { const r = await meta(x, `${w}/message_templates?fields=name,language,status,category&limit=200`); if (r.err) return r; for (const q of r.j.data || []) for (const k of KINDS) if (q.name === NAME(k) && LANGS.includes(q.language)) all[k + '.' + q.language] = String(q.status || 'PENDING').slice(0, 30); return {}; };
  const a = await look(); if (a.err) return { err: a.err }; const s = await meta(x, w + '/subscribed_apps', {}); let err = s.err || '';
  for (const k of KINDS) for (const l of LANGS) if (!all[k + '.' + l]) { const r = await meta(x, w + '/message_templates', forMeta(k, l)); if (r.err) err = err || r.err; else all[k + '.' + l] = String(r.j.status || 'PENDING').slice(0, 30); }
  return { all, err };
}
/* Meta calls: is it really Meta? The body is signed with the app secret */
export async function signed(w, raw, head) {
  if (!w || !w.secret) return false; const e = new TextEncoder(), key = await crypto.subtle.importKey('raw', e.encode(w.secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), m = await crypto.subtle.sign('HMAC', key, e.encode(raw));
  return same(String(head || ''), 'sha256=' + [...new Uint8Array(m)].map(b => b.toString(16).padStart(2, '0')).join(''));
}
const list = v => Array.isArray(v) ? v : [];
/* what stands in one call: news about our messages, and answers of customers */
export function read(b, phone) {
  const news = [], said = []; for (const e of list(b && b.entry)) for (const c of list(e && e.changes)) {
    const v = c && c.field === 'messages' && c.value; if (!v || String(v.metadata && v.metadata.phone_number_id) !== phone) continue;
    for (const s of list(v.statuses)) if (s) news.push({ tag: String(s.biz_opaque_callback_data || ''), s: s.status === 'failed' ? 'fail' : String(s.status || ''), err: s.errors && s.errors[0] ? `${s.errors[0].code}: ${s.errors[0].title || s.errors[0].message || ''}`.slice(0, 220) : '' });
    for (const m of list(v.messages)) if (m) { const p = list(v.contacts)[0] || {}; said.push({ id: String(m.id || ''), from: String(m.from || p.wa_id || ''), uid: String(m.from_user_id || p.user_id || '').slice(0, 200), text: String(m.type === 'text' && m.text && m.text.body || m.button && m.button.text || '[' + (m.type || '?') + ']') }); }
  } return { news, said };
}
export const isStop = s => /^(stop|unsubscribe|cancel|बंद|बंद करा|बंद करो|बंद करें|थांबा|थांबवा|रोको|रोकें|नको)$/i.test(s.trim().replace(/[.!।]+$/, ''));
