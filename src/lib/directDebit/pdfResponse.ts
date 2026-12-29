import { NextResponse } from 'next/server';
import { confirmationFilename, confirmationPdf } from '@/lib/pdf/DirectDebitConfirmation';
import type { DebitRecord } from './signUp';

/** The confirmation, made now so the status on it is today's. */
export async function pdfResponse(record: DebitRecord, view: 'inline' | 'attachment'): Promise<NextResponse> {
  return new NextResponse(new Uint8Array(await confirmationPdf(record)), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${view}; filename="${confirmationFilename(record.reference)}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}
