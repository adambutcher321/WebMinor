# Direct Debit

`/start/<plan>` (three steps) → Stripe's bank details page → `/start/done`. Nothing is charged until
Adam starts the payments, from the link in his "Direct Debit signed" email or from
`/admin/direct-debits`. Stripe holds everything: there is no database, and bank details never reach
this website.

| Setting | What it does |
|---|---|
| `NEXT_PUBLIC_DIRECT_DEBIT` | `on` shows the links and pages. `private` opens the pages with no links to them. Anything else hides them all. Needs a new deployment to change. Previews count as `on`. |
| `STRIPE_SECRET_KEY` | Test key (`sk_test_...`). A live key is refused unless `DIRECT_DEBIT_LIVE=yes`. |
| `STRIPE_WEBHOOK_SECRET` | From the webhook for `/api/direct-debit/webhook`. |
| `DIRECT_DEBIT_LIVE=yes` | Allows a live key. |
| `DIRECT_DEBIT_SECRET` | Optional. 32 or more random characters that sign cookies, links and the evidence record. Without it the Stripe key signs them, so changing that key later breaks old links and makes old records read as edited. |
| `DIRECT_DEBIT_LOGO=approved` | Shows the Direct Debit logo on the live site. Only once Stripe has approved it **in writing**. |
| `RESEND_API_KEY`, `ENQUIRY_FROM`, `ENQUIRY_TO` | Shared with the contact form. The key needs full access, not sending only, for the admin page to show whether an email was delivered. |

## Stripe webhook

One endpoint, `https://www.webminor.co.uk/api/direct-debit/webhook`, with these events:

- `checkout.session.completed`
- `mandate.updated`
- `payment_method.automatically_updated`
- `invoice.payment_failed`
- `charge.dispute.created`

Without `mandate.updated`, nobody is emailed when a bank refuses or cancels a Direct Debit.

## Where things are

| File in `src/lib/directDebit` | Holds |
|---|---|
| `official.ts` | Wording copied from Stripe and Bacs, with versions. Never reword it. |
| `logo.ts` | Bacs's own logo artwork, its rules and the approval switch. |
| `fields.ts` | What counts as filled in, for the browser and the server. |
| `signUp.ts` | Sign up, record, resend, sync, start, cancel. |
| `status.ts` | Stripe's answer in words. Only the bank makes one "Active". |
| `evidence.ts` | The sealed agreement and the linked history. |
| `security.ts` | Signed cookies and links. |
| `admin.ts` | What the admin pages read. |

Changing `/terms/monthly-plans` needs a new `PLAN_TERMS_VERSION`.

## Rehearse without Stripe

    npm run direct-debit:rehearse        # pretend Stripe on 4242, site on 3020

Emails print in the terminal, including the admin sign-in link. On the pretend bank page, account
`00033333` is refused by the bank and anything else waits. Then play the bank, with the `cus_` ID from
the admin address:

    curl localhost:4242/control/bank/cus_x/accepted      # or refused, revoked
    curl localhost:4242/control/payment/cus_x/paid       # or failed, disputed
    curl localhost:4242/control/completed/cus_x          # send the sign-up event again
    curl localhost:4242/control/down/yes                 # Stripe stops answering

## With a real Stripe test key

1. In a Stripe sandbox, switch on **Bacs Direct Debit** under Settings, Payment methods.
2. Put the sandbox key and `NEXT_PUBLIC_DIRECT_DEBIT=on` in `.env.local`, then `npm run dev`. For a
   Vercel preview, add `STRIPE_SECRET_KEY` for **Preview** only.
3. Sort code `10-88-00` with account `00012345` (works), `00033333` (bank refuses it), `33333335`
   (payment not authorised), `22222227` (no money), `55555559` (refund claim).
4. Add the webhook above, pointing at the preview.

Stripe doesn't send its own Direct Debit emails in a sandbox.

## Still to do

- Stripe approves the logo in writing, then `DIRECT_DEBIT_LOGO=approved`. Until then it stays hidden.
- One real Direct Debit, start to finish. A real sign-up went through on 29 December 2026. Still to see:
  the bank accepting it, a payment, a refund and a cancellation.

Done 28 December 2026: Adam approved `/terms/monthly-plans`; Stripe approved the WebMinor account for
Bacs, and its customer emails are switched on. 29 December 2026: Adam switched the links on,
and approved the new privacy and cookie wording and this version going live,
and set all five webhook events.
