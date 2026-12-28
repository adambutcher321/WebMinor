/* A pretend Stripe for rehearsing the Direct Debit sign-up on this computer.
   No account, no network, no money. It answers only the calls the site makes,
   keeps everything in memory, and is no proof that Stripe itself will agree:
   run the same steps with a real sk_test_ key before trusting it.

     node scripts/direct-debit/stand-in.mjs        (then see README.md) */
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';

const PORT = 4242;
const db = { customers: {}, sessions: {}, products: {}, taxRates: [], subscriptions: [] };
const id = (p) => `${p}_${randomBytes(9).toString('hex')}`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** a[b][0][c]=1 → { a: { b: { 0: { c: '1' } } } } */
function parse(body) {
  const out = {};
  for (const [key, value] of new URLSearchParams(body)) {
    const path = key.replace(/\]/g, '').split('[');
    let at = out;
    path.slice(0, -1).forEach((k) => (at = at[k] ??= {}));
    at[path.at(-1)] = value;
  }
  return out;
}

const pay = (s) => `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Stand-in bank details page</title>
<style>body{font:16px/1.5 system-ui;margin:0;background:#fff;color:#1a1f36}.b{background:#ffe08a;padding:14px 20px;text-align:center}main{max-width:420px;margin:32px auto;padding:0 20px}
label{display:block;margin:0 0 16px;font-weight:600}input{display:block;box-sizing:border-box;width:100%;margin-top:6px;padding:13px;font:inherit;border:1px solid #8792a2;border-radius:6px}
button{width:100%;padding:15px;font:inherit;font-weight:600;border:0;border-radius:6px;background:#1a1f36;color:#fff;cursor:pointer}small{display:block;margin-top:14px;color:#4f566b;font-size:14px}</style>
<div class="b"><strong>Practice page.</strong> Stripe's own page goes here. Use made-up details only.</div>
<main><h1>Bank details</h1><form method="post">
<label>Name on the account<input name="n" required value="Test Customer"></label>
<label>Address<input name="a" required value="1 Test Street, Saltash, PL12 1AA"></label>
<label>Sort code<input name="s" required value="10-88-00"></label>
<label>Account number<input name="c" required value="00012345"></label>
<button>Set up Direct Debit</button><small>${esc(s.custom_text?.submit?.message)}</small></form>
<p><a href="${esc(s.cancel_url)}">Go back</a></p></main></html>`;

createServer(async (req, res) => {
  let body = '';
  for await (const chunk of req) body += chunk;
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const [, first, kind, a, b] = url.pathname.split('/');
  const p = parse(body);
  const json = (v, code = 200) => {
    res.writeHead(code, { 'content-type': 'application/json', 'request-id': id('req') });
    res.end(JSON.stringify(v));
  };
  const missing = () => json({ error: { type: 'invalid_request_error', code: 'resource_missing', message: 'No such object' } }, 404);

  if (first === 'pay') {
    const s = db.sessions[kind];
    if (!s) return missing();
    if (req.method === 'POST') {
      s.status = 'complete';
      s.setup_intent = { id: id('seti'), object: 'setup_intent', status: 'succeeded', payment_method: id('pm') };
      res.writeHead(303, { location: s.success_url.replace('{CHECKOUT_SESSION_ID}', s.id) });
      return res.end();
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(pay(s));
  }

  console.log(req.method, url.pathname, body ? JSON.stringify(p) : '');
  const post = req.method === 'POST';
  if (kind === 'customers') {
    if (post && !a) {
      const c = { id: id('cus'), object: 'customer', invoice_settings: { default_payment_method: null }, ...p };
      return json((db.customers[c.id] = c));
    }
    const c = db.customers[a];
    if (!c) return missing();
    if (post) {
      Object.assign(c.metadata, p.metadata);
      Object.assign(c.invoice_settings, p.invoice_settings);
    }
    return json(c);
  }
  if (kind === 'checkout') {
    if (post) {
      const s = { object: 'checkout.session', status: 'open', setup_intent: null, ...p, id: id('cs_test') };
      s.url = `http://localhost:${PORT}/pay/${s.id}`;
      return json((db.sessions[s.id] = s));
    }
    return db.sessions[b] ? json(db.sessions[b]) : missing();
  }
  if (kind === 'products') {
    if (post) return json((db.products[p.id] = { object: 'product', ...p }));
    return db.products[a] ? json(db.products[a]) : missing();
  }
  if (kind === 'tax_rates') {
    if (!post) return json({ object: 'list', data: db.taxRates, has_more: false });
    const r = { id: id('txr'), object: 'tax_rate', ...p, percentage: Number(p.percentage) };
    db.taxRates.push(r);
    return json(r);
  }
  if (kind === 'subscriptions') {
    if (!post) {
      return json({ object: 'list', data: db.subscriptions.filter((s) => s.customer === url.searchParams.get('customer')), has_more: false });
    }
    const s = { id: id('sub'), object: 'subscription', status: 'active', ...p };
    db.subscriptions.push(s);
    return json(s);
  }
  return missing();
}).listen(PORT, '127.0.0.1', () => console.log(`Pretend Stripe on http://localhost:${PORT}`));
