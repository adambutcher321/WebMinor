import { NextRequest, NextResponse } from 'next/server';
import { isCustomerId, requireAdmin } from '@/lib/directDebit/admin';
import { pdfResponse } from '@/lib/directDebit/pdfResponse';
import { getRecord } from '@/lib/directDebit/signUp';

export async function GET(_: NextRequest, { params }: { params: Promise<{ customer: string }> }) {
  const stripe = await requireAdmin();
  const { customer } = await params;
  const record = isCustomerId(customer) ? await getRecord(stripe, customer).catch(() => null) : null;
  if (!record?.mandateId) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return pdfResponse(record, 'attachment');
}
