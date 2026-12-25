/* pay.mjs: the bank side. A payment counts only when the bank's own signed message says so; what a phone claims is never believed.
   Two kinds with the same functions: the practice bank (no money anywhere) and Cashfree (real money, only when its keys are set).
   read(raw, headers) → [{ type: 'paid' | 'back', order, pay, n, ref }] or null when the signature is wrong. */
const enc = new TextEncoder();
const mac = async (secret, text) => new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), enc.encode(text)));
export const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
const b64 = b => btoa(String.fromCharCode(...b));
/* compares without telling, by the time it takes, how much was right */
export function same(a, b) { a = String(a); b = String(b); let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return d === 0; }

export function practiceBank(secret) {
  const sign = async raw => hex(await mac(secret, raw));
  return {
    name: 'practice', sign,
    async bill() { return { kind: 'practice' }; },
    async read(raw, h) { if (!same(h.get('x-signature') || '', await sign(raw))) return null; const m = JSON.parse(raw); return [m]; },
    /* the practice bank "sends" its message at once: { raw, headers } goes through the same door as a real one */
    async message(m) { const raw = JSON.stringify(m); return { raw, headers: new Headers({ 'x-signature': await sign(raw) }) }; },
    async refund(o, r) { return this.message({ type: 'back', order: o.id, pay: r.pay || r.ref, n: r.n, ref: 'back_' + (r.pay || r.ref) }); }
  };
}

/* Cashfree Payments. Small amounts: a payment page (UPI, card). Big amounts: an account number made for this one order, so a bank transfer names its payer by itself.
   Not used before the owner's account exists; tested here against a made-up Cashfree. Its rules: https://www.cashfree.com/docs */
export function cashfree(env, net = fetch) {
  const base = env.CASHFREE_TEST === '1' ? 'https://sandbox.cashfree.com/pg' : 'https://api.cashfree.com/pg', H = { 'content-type': 'application/json', 'x-api-version': '2023-08-01', 'x-client-id': env.CASHFREE_ID, 'x-client-secret': env.CASHFREE_SECRET };
  const call = async (path, body, key) => { const r = await net(base + path, { method: 'POST', headers: { ...H, ...(key ? { 'x-idempotency-key': key } : {}) }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({})); if (!r.ok && r.status !== 409) throw new Error('cashfree ' + r.status + ' ' + (j.message || '')); return j; };
  const oid = (o, p) => o.id + '-' + p.id;
  return {
    name: 'cashfree',
    async bill(o, p) {
      const j = await call('/links', { link_id: oid(o, p), link_amount: p.n, link_currency: 'INR', link_purpose: 'Lift ' + o.id + ' ' + p.k, customer_details: { customer_phone: o.phone, customer_name: o.name }, link_notify: { send_sms: false, send_email: false }, link_meta: { notify_url: env.HOOK_URL, upi_intent: true }, link_notes: { order: o.id, pay: p.id } }, oid(o, p));
      return { kind: 'page', url: j.link_url };
    },
    async read(raw, h) {
      const ts = h.get('x-webhook-timestamp') || '', sig = h.get('x-webhook-signature') || ''; if (!same(sig, b64(await mac(env.CASHFREE_SECRET, ts + raw)))) return null;
      const m = JSON.parse(raw), d = m.data || {}, id = String((d.link_id || (d.order && (d.order.order_tags && d.order.order_tags.link_id || d.order.order_id)) || (d.refund && d.refund.refund_id) || '')), [order, pay] = id.split('-');
      if (/^PAYMENT_LINK_EVENT$/.test(m.type) && d.link_status === 'PAID') return [{ type: 'paid', order, pay, n: Math.round(+d.link_amount_paid), ref: String(d.order && (d.order.transaction_id || d.order.order_id) || id) }];
      if (/^REFUND_STATUS_WEBHOOK$/.test(m.type) && d.refund && d.refund.refund_status === 'SUCCESS') return [{ type: 'back', order, pay, n: Math.round(+d.refund.refund_amount), ref: String(d.refund.cf_refund_id) }];
      return [];                                       // other messages are true but change nothing
    },
    async refund(o, r) { const p = o.pays.find(x => x.id === r.pay), ref = p ? p.ref : r.ref; await call('/orders/' + encodeURIComponent(ref) + '/refunds', { refund_amount: r.n, refund_id: o.id + '-' + (r.pay || 'odd') }, o.id + '-back-' + (r.pay || r.ref)); return null; }
  };
}
