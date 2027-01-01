/* A pretend Stripe for rehearsing the Direct Debit sign-up on this computer.
   No account, no network, no money. It answers only the calls the site makes,
   keeps everything in memory, and is no proof that Stripe itself will agree:
   run the same steps with a real sk_test_ key before trusting it.

     node scripts/direct-debit/stand-in.mjs        (then see README.md) */
import { createServer } from 'node:http';
import { createHmac, randomBytes } from 'node:crypto';

const PORT = 4242;
const SITE = process.env.SITE ?? 'http://localhost:3020';
const db = { customers: {}, sessions: {}, products: {}, coupons: {}, intents: {}, taxRates: [], subscriptions: [], methods: {}, mandates: {}, payments: [], charges: {} };
/** Answers already given, by idempotency key, as Stripe keeps them. */
const answered = new Map();
const now = () => Math.floor(Date.now() / 1000);
const list = (data) => ({ object: 'list', data, has_more: false });

/** Tells the site something happened, signed the way Stripe signs it. */
async function tell(type, object, event = id('evt')) {
  const payload = JSON.stringify({ id: event, object: 'event', type, livemode: false, created: now(), data: { object } });
  const t = now();
  const v1 = createHmac('sha256', process.env.STRIPE_WEBHOOK_SECRET ?? 'whsec_stand_in').update(`${t}.${payload}`).digest('hex');
  const res = await fetch(`${SITE}/api/direct-debit/webhook`, { method: 'POST', body: payload, headers: { 'stripe-signature': `t=${t},v1=${v1}` } }).catch(() => null);
  console.log('EVENT', type, res?.status ?? 'site not reached');
  return res?.status ?? 0;
}

const bankAnswers = (m, status) => {
  m.payment_method_details.bacs_debit.network_status = status;
  m.status = { accepted: 'active', pending: 'pending' }[status] ?? 'inactive';
};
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
<label>Address<input name="a" required value="1 Test Street"></label>
<label>Town<input name="t" required value="Saltash"></label>
<label>Postcode<input name="p" required value="PL12 1AA"></label>
<label>Sort code<input name="s" required value="10-88-00"></label>
<label>Account number<input name="c" required value="00012345"></label>
<button>Set up Direct Debit</button><small>${esc(s.custom_text?.submit?.message)}</small></form>
<p><a href="${esc(s.cancel_url)}">Go back</a></p></main></html>`;

/** Stripe drops a note when it is set to nothing, and refuses more than 50 or any over 500 characters. */
function note(thing, more = {}) {
  const next = { ...thing.metadata };
  for (const [k, v] of Object.entries(more)) {
    if (v === '') delete next[k];
    else next[k] = v;
  }
  const over = Object.entries(next).find(([k, v]) => k.length > 40 || v.length > 500);
  if (over || Object.keys(next).length > 50) return `Metadata too big: ${over?.[0] ?? 'over 50 keys'}`;
  thing.metadata = next;
  return null;
}

const cardPage = (s) => `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Stand-in card page</title>
<style>body{font:16px/1.5 system-ui;margin:0;background:#fff;color:#1a1f36}.b{background:#ffe08a;padding:14px 20px;text-align:center}main{max-width:420px;margin:32px auto;padding:0 20px}button{width:100%;padding:15px;font:inherit;font-weight:600;border:0;border-radius:6px;background:#1a1f36;color:#fff}</style>
<div class="b"><strong>Practice page.</strong> Stripe's own card page goes here.</div><main><h1>${(s.amount_total / 100).toFixed(2)}</h1>
<ul>${Object.values(s.line_items).map((l) => `<li>${esc(l.price_data.product_data.name)}: ${(l.price_data.unit_amount / 100).toFixed(2)}<br>${esc(l.price_data.product_data.description)}</li>`).join('')}</ul>
<form method="post"><button>Pay</button></form><p><a href="${esc(s.cancel_url)}">Go back</a></p></main></html>`;

createServer(async (req, res) => {
  let body = '';
  for await (const chunk of req) body += chunk;
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const [, first, kind, a, b] = url.pathname.split('/');
  if (first === 'mandate-document') return res.end('Practice only. Stripe’s copy of the signed Instruction goes here.');
  const p = parse(body);
  const json = (v, code = 200) => {
    res.writeHead(code, { 'content-type': 'application/json', 'request-id': id('req') });
    res.end(JSON.stringify(v));
  };
  const missing = () => json({ error: { type: 'invalid_request_error', code: 'resource_missing', message: 'No such object' } }, 404);

  if (first === 'pay') {
    const s = db.sessions[kind];
    if (!s) return missing();
    if (s.mode === 'payment') {
      if (s.status !== 'open') return res.end(`This page is ${s.status}.`);
      if (req.method !== 'POST') {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        return res.end(cardPage(s));
      }
      const pi = id('pi');
      db.charges[`ch_${pi}`] = { id: `ch_${pi}`, object: 'charge', created: now(), customer: null, disputed: false, refunded: false, amount_refunded: 0, metadata: s.payment_intent_data.metadata, billing_details: { name: 'Test Customer' }, payment_method_details: { type: 'card' } };
      db.intents[pi] = { id: pi, object: 'payment_intent', status: 'succeeded', amount: s.amount_total, latest_charge: db.charges[`ch_${pi}`] };
      Object.assign(s, { status: 'complete', payment_status: 'paid', payment_intent: pi, customer_details: { email: s.customer_email, name: 'Test Customer', address: { line1: '1 Test Street', line2: null, city: 'Saltash', state: null, postal_code: 'PL12 1AA', country: 'GB' } } });
      // "late" leaves the webhook to do it all, as when somebody shuts the window.
      if (url.searchParams.has('late')) return res.end('Paid. Window closed before going back.');
      res.writeHead(303, { location: s.success_url.replace('{CHECKOUT_SESSION_ID}', s.id) });
      return res.end();
    }
    if (req.method === 'POST') {
      const account = p.c.replace(/\D/g, '');
      const pm = (db.methods[id('pm')] = {
        object: 'payment_method', type: 'bacs_debit', customer: s.customer, created: now(),
        billing_details: { name: p.n, address: { line1: p.a, line2: null, city: p.t, state: null, postal_code: p.p, country: 'GB' } },
        bacs_debit: { sort_code: p.s.replace(/\D/g, ''), last4: account.slice(-4), fingerprint: 'practice' },
      });
      pm.id = Object.keys(db.methods).at(-1);
      const mandate = {
        id: id('mandate'), object: 'mandate', type: 'multi_use', payment_method: pm.id, multi_use: {},
        payment_method_details: {
          type: 'bacs_debit',
          bacs_debit: { reference: `WEBMINOR-${randomBytes(4).toString('hex').toUpperCase()}`, display_name: null, service_user_number: null, url: `http://localhost:${PORT}/mandate-document` },
        },
      };
      bankAnswers(mandate, 'pending');
      db.mandates[mandate.id] = mandate;
      s.status = 'complete';
      s.setup_intent = { id: id('seti'), object: 'setup_intent', status: 'succeeded', payment_method: pm.id, mandate: mandate.id };
      // Stripe's test account 00033333: the bank turns the Instruction down.
      if (account === '00033333') bankAnswers(mandate, 'refused');
      res.writeHead(303, { location: s.success_url.replace('{CHECKOUT_SESSION_ID}', s.id) });
      return res.end();
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(pay(s));
  }

  // Rehearsal controls, for the things only a bank does. See README.md.
  if (first === 'control') {
    const m = Object.values(db.mandates).find((x) => db.methods[x.payment_method].customer === a || x.customer === a);
    if (kind === 'bank' && m) {
      bankAnswers(m, b);
      return json({ site: await tell('mandate.updated', m) });
    }
    const pay = db.payments.find((x) => x.customer === a);
    if (kind === 'payment' && pay) {
      if (b === 'paid') Object.assign(pay, { status: 'succeeded', last_payment_error: null });
      if (b === 'failed') Object.assign(pay, { status: 'requires_payment_method', last_payment_error: { code: 'insufficient_funds' } });
      if (b === 'disputed') pay.latest_charge = db.charges[`ch_${pay.id}`] = { id: `ch_${pay.id}`, object: 'charge', customer: a, disputed: true };
      const c = db.customers[a];
      const invoice = { id: `in_${pay.id}`, attempt_count: 1, customer: a, customer_name: c.name, customer_email: c.email, amount_due: pay.amount, next_payment_attempt: now() + 5 * 86400 };
      if (b === 'failed') return json({ site: await tell('invoice.payment_failed', invoice) });
      if (b === 'disputed') return json({ site: await tell('charge.dispute.created', { id: `du_${pay.id}`, charge: `ch_${pay.id}`, amount: pay.amount }) });
      return json({ site: await tell('invoice.paid', invoice) });
    }
    if (kind === 'completed') return json({ site: await tell('checkout.session.completed', Object.values(db.sessions).find((x) => x.customer === a)) });
    // A payment link's own events: /control/link/<session>/paid|disputed|refunded
    if (kind === 'link' && db.sessions[a]) {
      const s = db.sessions[a];
      const charge = db.charges[`ch_${s.payment_intent}`];
      if (b === 'paid') return json({ site: await tell('checkout.session.completed', s) });
      if (b === 'refunded') return json(Object.assign(charge, { refunded: true }));
      if (b === 'disputed') return json({ site: await tell('charge.dispute.created', { id: `du_${a}`, charge: charge.id, amount: s.amount_total, reason: 'product_not_received', evidence_details: { due_by: now() + 7 * 86400 } }) });
    }
    if (kind === 'down') return json({ down: (db.down = a === 'yes') });
    if (kind === 'dump') return json(db);
    return missing();
  }

  if (db.down) return json({ error: { type: 'api_error', message: 'Pretend Stripe is switched off' } }, 500);
  console.log(req.method, url.pathname);
  const post = req.method === 'POST';
  const idempotency = req.headers['idempotency-key'];
  if (post && idempotency) {
    const earlier = answered.get(idempotency);
    if (earlier && earlier.body !== body) return json({ error: { type: 'idempotency_error', message: 'Same key, different request' } }, 400);
    if (earlier) return json(JSON.parse(earlier.answer));
    const end = res.end.bind(res);
    res.end = (text) => {
      if (res.statusCode < 400) answered.set(idempotency, { body, answer: text });
      return end(text);
    };
  }
  const expands = [...url.searchParams].filter(([k]) => k.startsWith('expand')).map(([, v]) => v);
  if (kind === 'customers') {
    if (post && !a) {
      const c = { id: id('cus'), object: 'customer', created: now(), livemode: false, invoice_settings: { default_payment_method: null }, metadata: {}, ...p };
      return json((db.customers[c.id] = c));
    }
    if (a === 'search') {
      const wanted = /metadata\["mandate"\]:"(\w+)"/.exec(url.searchParams.get('query') ?? '')?.[1];
      return json(list(Object.values(db.customers).filter((x) => x.metadata.mandate === wanted)));
    }
    if (!a) return json(list(Object.values(db.customers).filter((x) => !url.searchParams.has('email') || x.email === url.searchParams.get('email')).reverse()));
    const c = db.customers[a];
    if (!c) return missing();
    if (post) {
      const over = Object.entries(p.metadata ?? {}).find(([k, v]) => k.length > 40 || v.length > 500);
      if (over || Object.keys({ ...c.metadata, ...p.metadata }).length > 50) {
        return json({ error: { type: 'invalid_request_error', message: `Metadata too big: ${over?.[0] ?? 'over 50 keys'}` } }, 400);
      }
      Object.assign(c.metadata, p.metadata);
      Object.assign(c.invoice_settings, p.invoice_settings);
      if (p.address) c.address = p.address;
    }
    return json(c);
  }
  if (kind === 'checkout') {
    if (post && b && url.pathname.endsWith('/expire')) {
      const s = db.sessions[b];
      if (!s) return missing();
      if (s.status !== 'open') return json({ error: { type: 'invalid_request_error', message: `Only open sessions can be expired. This one is ${s.status}.` } }, 400);
      s.status = 'expired';
      return json(s);
    }
    if (post && p.mode === 'payment') {
      const s = { object: 'checkout.session', status: 'open', payment_status: 'unpaid', payment_intent: null, customer_details: null, ...p, id: id('cs_test') };
      const problem = note(s, p.metadata);
      if (problem) return json({ error: { type: 'invalid_request_error', message: problem } }, 400);
      s.amount_total = Object.values(p.line_items).reduce((sum, l) => sum + Number(l.price_data.unit_amount) * Number(l.quantity), 0);
      s.url = `http://localhost:${PORT}/pay/${s.id}`;
      return json((db.sessions[s.id] = s));
    }
    if (post) {
      const s = { object: 'checkout.session', status: 'open', setup_intent: null, ...p, id: id('cs_test') };
      s.url = `http://localhost:${PORT}/pay/${s.id}`;
      return json((db.sessions[s.id] = s));
    }
    const s = db.sessions[b];
    if (!s) return missing();
    if (s.mode === 'payment' && s.payment_intent && expands.length) return json({ ...s, payment_intent: db.intents[s.payment_intent] });
    if (!s.setup_intent || !expands.length) return json(s);
    return json({ ...s, setup_intent: { ...s.setup_intent, payment_method: db.methods[s.setup_intent.payment_method], mandate: db.mandates[s.setup_intent.mandate] } });
  }
  if (kind === 'mandates') {
    const m = db.mandates[a];
    return m ? json(expands.length ? { ...m, payment_method: db.methods[m.payment_method] } : m) : missing();
  }
  if (kind === 'payment_methods') {
    const pm = db.methods[a];
    if (!pm) return missing();
    if (b === 'detach') {
      const m = Object.values(db.mandates).find((x) => x.payment_method === a);
      m.customer = pm.customer;
      db.customers[pm.customer].invoice_settings.default_payment_method = null;
      pm.customer = null;
      bankAnswers(m, 'revoked');
      setTimeout(() => tell('mandate.updated', m), 300);
    }
    return json(pm);
  }
  if (kind === 'charges') return db.charges[a] ? json(db.charges[a]) : missing();
  if (kind === 'payment_intents' && a) return db.intents[a] ? json(db.intents[a]) : missing();
  if (kind === 'payment_intents') return json(list(db.payments.filter((x) => !url.searchParams.has('customer') || x.customer === url.searchParams.get('customer'))));
  /** Products and coupons are made, read, changed, listed and deleted in the same way. */
  const shelf = (things, object, start = {}) => {
    const one = things[a];
    if (a && !one) return missing();
    if (req.method === 'DELETE') {
      delete things[a];
      return json({ id: a, object, deleted: true });
    }
    if (!post) return json(one ?? list(Object.values(things).reverse()));
    if (!one && things[p.id]) return json({ error: { type: 'invalid_request_error', code: 'resource_already_exists', message: `${object} already exists.` } }, 400);
    const { metadata, active, ...rest } = p;
    const next = { ...(one ?? { object, created: now(), metadata: {}, ...start }), ...rest, ...(active !== undefined && { active: active === 'true' }) };
    for (const k of ['percent_off', 'amount_off']) if (next[k]) next[k] = Number(next[k]);
    const problem = note(next, metadata);
    if (problem) return json({ error: { type: 'invalid_request_error', message: problem } }, 400);
    return json((things[next.id] = next));
  };
  if (kind === 'coupons') return shelf(db.coupons, 'coupon');
  if (kind === 'products') {
    return shelf(db.products, 'product', { active: true });
  }
  if (kind === 'tax_rates') {
    if (!post) return json(list(db.taxRates));
    const r = { id: id('txr'), object: 'tax_rate', ...p, percentage: Number(p.percentage) };
    db.taxRates.push(r);
    return json(r);
  }
  if (kind === 'subscriptions') {
    if (req.method === 'DELETE') {
      const s = db.subscriptions.find((x) => x.id === a);
      s.status = 'canceled';
      return json(s);
    }
    if (!post) {
      const [who, status] = [url.searchParams.get('customer'), url.searchParams.get('status')];
      return json(list(db.subscriptions.filter((s) => (!who || s.customer === who) && (status === 'all' || s.status !== 'canceled'))));
    }
    const net = Number(p.items[0].price_data.unit_amount);
    const setup = Number(p.add_invoice_items?.[0].price_data.unit_amount ?? 0);
    const s = { id: id('sub'), object: 'subscription', status: 'active', cancel_at_period_end: false, created: now(), ...p, items: list([{ current_period_end: now() + 30 * 86400 }]) };
    db.subscriptions.push(s);
    db.payments.push({ id: id('pi'), object: 'payment_intent', status: 'processing', customer: p.customer, amount: ((net + setup) * 120) / 100, created: now(), latest_charge: null, last_payment_error: null });
    return json(s);
  }
  return missing();
}).listen(PORT, '127.0.0.1', () => console.log(`Pretend Stripe on http://localhost:${PORT}`));
