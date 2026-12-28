// @vitest-environment node
import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { confirmationPdf } from './DirectDebitConfirmation';

const pages = (pdf: Buffer) => pdf.toString('latin1').match(/\/Type \/Page\b/g)?.length;

it('stays on one page with the longest details and with the fewest', async () => {
  const longest = await confirmationPdf({
    business: 'The Tamar Valley Plumbing, Heating and Bathroom Installation Company (South West) Limited',
    contactName: 'Christopher Bartholomew Featherstonehaugh-Smythe',
    email: 'christopher.featherstonehaugh-smythe@plumbing-and-heating.example.com',
    planName: 'Dominate', monthly: 199, setup: 499, minimumMonths: 3,
    signedAt: new Date('2026-12-28T18:10:00Z'), reference: 'THL6SZUWSNVCZSJK9T', accountLast4: '2345',
  });
  const fewest = await confirmationPdf({
    business: 'A', contactName: 'B', email: 'a@b.uk', planName: 'Essential', monthly: 50, setup: 0, minimumMonths: 0,
    signedAt: new Date('2026-06-30T23:30:00Z'), reference: null, accountLast4: null,
  });
  if (process.env.PDF_OUT) {
    writeFileSync(`${process.env.PDF_OUT}/long.pdf`, longest);
    writeFileSync(`${process.env.PDF_OUT}/short.pdf`, fewest);
  }
  expect(pages(longest)).toBe(1);
  expect(pages(fewest)).toBe(1);
});
