# Direct Debit sign-up

`/start/<plan>` → Stripe's bank details page → `/start/done`. Nothing is charged until Adam opens the
link in his "Direct Debit signed" email (`/start/payments`) and presses the button. Stripe holds
everything: there is no database.

| Setting | What it does |
|---|---|
| `NEXT_PUBLIC_DIRECT_DEBIT` | `on` shows the links and pages. `private` opens the pages with no links to them, for a real test. Anything else hides them all. Needs a new deployment to change. |
| `STRIPE_SECRET_KEY` | Test key (`sk_test_...`). A live key is refused unless `DIRECT_DEBIT_LIVE=yes`. |
| `STRIPE_WEBHOOK_SECRET` | From the webhook for `/api/direct-debit/webhook`. |
| `DIRECT_DEBIT_LIVE=yes` | Allows a live key. |

## Rehearse without Stripe

    npm run direct-debit:rehearse        # pretend Stripe on 4242, site on 3020

Emails print in the terminal.

## With a real Stripe test key

1. In Stripe's test mode, switch on **Bacs Direct Debit** under Settings, Payment methods.
2. Put the test key and `NEXT_PUBLIC_DIRECT_DEBIT=on` in `.env.local`, then `npm run dev`.
3. Test bank details: sort code `10-88-00`, account `00012345`.
4. Add a webhook to `/api/direct-debit/webhook` for `checkout.session.completed` and
   `invoice.payment_failed`.

Changing the Stripe key stops links in earlier "Direct Debit signed" emails from working. Start those
customers in Stripe instead.

## Before going live

- Done 28 December 2026: Adam approved `/terms/monthly-plans`; the privacy page covers Stripe; `/terms` links to the plan terms.
- Done 28 December 2026: Stripe approved the WebMinor account for Bacs, and its customer emails are switched on.
- 29 December 2026: Adam changed `NEXT_PUBLIC_DIRECT_DEBIT` from `private` to `on`, so the links show.
- Not recorded as done yet: one real Direct Debit, start to finish.
