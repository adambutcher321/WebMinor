// @vitest-environment node
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { AUTHORITY, GUARANTEE } from '@/lib/directDebit/official';
import type { DebitRecord } from '@/lib/directDebit/signUp';
import { confirmationFilename, confirmationPdf } from './DirectDebitConfirmation';

const pages = (pdf: Buffer) => pdf.toString('latin1').match(/\/Type \/Page\b/g)?.length;

const record = (over: Partial<DebitRecord>): DebitRecord => ({
  customerId: 'cus_1', reference: 'DD23456789', business: 'A', contactName: 'B', email: 'a@b.uk', phone: '',
  plan: { slug: 'essential', name: 'Essential', monthly: 50, setup: 0, minimumMonths: 0 },
  signedAt: new Date('2026-06-30T23:30:00Z'), signature: null, seal: 'intact', status: 'pending',
  agreed: { debit: true, authority: true, terms: true }, startedAt: null, planRunning: false,
  mandateId: 'mandate_1', mandateReference: null, mandateUrl: null, statementName: 'Stripe', serviceUserNumber: null,
  paymentMethod: 'pm_1', accountName: null, sortCode: null, accountLast4: null, address: null, metadata: { terms_version: '2026-12-28' }, ...over,
});

it('stays on two pages with the longest details and with the fewest', async () => {
  const longest = await confirmationPdf(
    record({
      business: 'The Tamar Valley Plumbing, Heating and Bathroom Installation Company (South West) Limited',
      contactName: 'Christopher Bartholomew Featherstonehaugh-Smythe',
      email: 'christopher.featherstonehaugh-smythe@plumbing-and-heating.example.com',
      phone: '01632 960123',
      plan: { slug: 'dominate', name: 'Dominate', monthly: 199, setup: 499, minimumMonths: 3 },
      status: 'failed', mandateReference: 'WEBMINOR-THL6SZUWSN', serviceUserNumber: '000000', statementName: 'Stripe',
      signature: { name: null, path: 'M20 100Q60 20 120 90L560 120' },
      accountName: 'The Tamar Valley Plumbing, Heating and Bathroom Installation Company (South West) Limited',
      sortCode: '**-**-00', accountLast4: '2345',
      address: { line1: 'Unit 14B, The Old Engine Shed Business Centre', line2: 'Lower Station Approach Road', city: 'Llanfairpwllgwyngyll', state: 'Isle of Anglesey', postal_code: 'LL61 5UJ', country: 'GB' },
    }),
  );
  const fewest = await confirmationPdf(record({}));
  if (process.env.PDF_OUT) {
    writeFileSync(`${process.env.PDF_OUT}/long.pdf`, longest);
    writeFileSync(`${process.env.PDF_OUT}/short.pdf`, fewest);
  }
  expect(pages(longest)).toBe(2);
  expect(pages(fewest)).toBe(2);
});

it('names the file after the reference, with nothing unsafe in it', () => {
  expect(confirmationFilename('DD23456789')).toBe('Direct-Debit-Confirmation-DD23456789.pdf');
  expect(confirmationFilename('../"x')).toBe('Direct-Debit-Confirmation-x.pdf');
});

const hasPdftotext = (() => {
  try {
    execFileSync('pdftotext', ['-v'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
})();

it.runIf(hasPdftotext)('carries the whole Guarantee, the disclosures and the page numbers as real text', async () => {
  const text = execFileSync('pdftotext', ['-', '-'], { input: await confirmationPdf(record({})) }).toString().replace(/\s+/g, ' ');
  expect(text).toContain(AUTHORITY.text);
  for (const point of GUARANTEE.points) expect(text).toContain(point);
  for (const part of ['Direct Debit Instruction Confirmation', 'Page 1 of 2', 'Page 2 of 2', '05143261', 'Submitted, waiting for the bank']) expect(text).toContain(part);
});

it.runIf(hasPdftotext)('never says an earlier customer ticked a box that wasn’t on their form, or that a started plan hasn’t', async () => {
  const input = await confirmationPdf(record({ agreed: { debit: false, authority: false, terms: true }, startedAt: new Date('2026-12-01T12:00:00Z'), planRunning: true, status: 'active' }));
  const text = execFileSync('pdftotext', ['-', '-'], { input }).toString().replace(/\s+/g, ' ');
  expect(text).toContain('On our website you also ticked this:');
  expect(text).not.toContain(AUTHORITY.text);
  expect(text).toContain('1 December 2026');
  expect(text).not.toMatch(/Not set yet|paid nothing/);
});

it.runIf(hasPdftotext)('never splits a postcode over two lines', async () => {
  const address = { line1: 'UNIT 9, EXAMPLE WATERSIDE PARK', line2: 'STATION ROAD', city: 'SALTASH, CORNWALL', state: null, postal_code: 'PL12 1AA', country: 'GB' };
  const input = await confirmationPdf(record({ address }));
  if (process.env.PDF_OUT) writeFileSync(`${process.env.PDF_OUT}/postcode.pdf`, input);
  expect(execFileSync('pdftotext', ['-layout', '-', '-'], { input }).toString()).toMatch(/PL12[ \u00a0]1AA/);
});
