/* Pretend Stripe and the site together, on this computer only. Ctrl+C stops both. */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
process.chdir(root);
await import('./stand-in.mjs');

const site = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-p', '3020'], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    STRIPE_SECRET_KEY: 'sk_test_stand_in',
    STRIPE_STAND_IN: 'http://localhost:4242',
    STRIPE_WEBHOOK_SECRET: 'whsec_stand_in',
    NEXT_PUBLIC_DIRECT_DEBIT: 'on',
    RESEND_API_KEY: '',
  },
});
site.on('exit', (code) => process.exit(code ?? 0));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => site.kill(signal));
