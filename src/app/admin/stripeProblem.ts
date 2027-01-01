/** Says what Stripe objected to. A key that isn't allowed to do something needs a different fix from Stripe being down. */
export function stripeProblem(err: unknown, needs: string): string {
  const { type, message } = err as { type?: string; message?: string };
  console.error('Private area action failed:', type ?? (err as Error).name);
  if (type === 'StripePermissionError') return `The website’s Stripe key isn’t allowed to do that. In Stripe, open Developers, then API keys, and give the key “Write” access to ${needs}.`;
  if (type === 'StripeInvalidRequestError') return `Stripe didn’t accept that: ${message}`;
  return 'Stripe didn’t answer. Reload the page to see where things stand, then try again.';
}
