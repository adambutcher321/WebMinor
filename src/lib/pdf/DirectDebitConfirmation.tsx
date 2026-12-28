import path from 'node:path';
import { Document, Font, Image, Page, StyleSheet, Text, View, renderToBuffer } from '@react-pdf/renderer';
import { money, withVat } from '@/lib/directDebit/plans';

/* The one-page PDF a customer keeps after signing up. Same mark, type and
   colours as the health report: a WebMinor ink header, then white so it prints.
   It is a confirmation and says so, because no money has changed hands yet. */

const PDF_DIR = path.join(process.cwd(), 'src/lib/pdf');
Font.register({
  family: 'Grotesk',
  fonts: [400, 500, 700].map((w) => ({ src: path.join(PDF_DIR, `fonts/SpaceGrotesk-${w}.ttf`), fontWeight: w })),
});
Font.registerHyphenationCallback((word) => (word.length > 24 ? word.split('') : [word]));

export interface ConfirmationDetails {
  business: string;
  contactName: string;
  email: string;
  planName: string;
  /** Whole pounds, before VAT. */
  monthly: number;
  setup: number;
  minimumMonths: number;
  signedAt: Date;
  /** The Direct Debit's own reference at the bank, when Stripe has one. */
  reference: string | null;
  accountLast4: string | null;
}

const C = { ink: '#0B0D10', text: '#1A1F26', muted: '#5B6573', line: '#DDE2E8', cyan: '#40E0FF', paper: '#FFFFFF' };

const s = StyleSheet.create({
  page: { fontFamily: 'Grotesk', fontSize: 10.5, lineHeight: 1.45, color: C.text, backgroundColor: C.paper },
  head: { backgroundColor: C.ink, color: C.paper, paddingHorizontal: 50, paddingTop: 32, paddingBottom: 28 },
  lockup: { flexDirection: 'row', alignItems: 'center', marginBottom: 28 },
  title: { fontSize: 30, fontWeight: 700, lineHeight: 1.1, letterSpacing: -0.6 },
  sub: { marginTop: 10, fontSize: 12, color: '#C4CBD4' },
  body: { paddingHorizontal: 50, paddingTop: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: C.line },
  label: { width: 130, color: C.muted },
  value: { flex: 1, textAlign: 'right', fontWeight: 500 },
  h2: { fontSize: 13, fontWeight: 700, marginTop: 20, marginBottom: 4 },
  foot: { position: 'absolute', left: 50, right: 50, bottom: 30, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line, fontSize: 8.5, color: C.muted },
});

const Row = ({ label, value }: { label: string; value: string }) => (
  <View style={s.row}>
    <Text style={s.label}>{label}</Text>
    {/* A very long email address shrinks to stay on one line, so it never gains a hyphen. */}
    <Text style={value.length > 56 && !value.includes(' ') ? [s.value, { fontSize: 8.5 }] : s.value}>{value}</Text>
  </View>
);

export function DirectDebitConfirmation(d: ConfirmationDetails) {
  const date = d.signedAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });
  const month = money(withVat(d.monthly));
  return (
    <Document title={`Direct Debit confirmation: ${d.business}`} author="WebMinor" language="en-GB">
      <Page size="A4" style={s.page}>
        <View style={s.head}>
          <View style={s.lockup}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt */}
            <Image src={path.join(PDF_DIR, 'assets/w-mark.png')} style={{ height: 44, width: 30, marginRight: 8, marginVertical: -6, position: 'relative', top: 5 }} />
            <Text style={{ fontSize: 21, fontWeight: 700, letterSpacing: -0.3 }}>
              Web<Text style={{ color: C.cyan }}>Minor</Text>
            </Text>
          </View>
          <Text style={s.title}>Direct Debit confirmation</Text>
          <Text style={s.sub}>Set up on {date}. No money was taken when you signed up.</Text>
        </View>

        <View style={s.body}>
          <Row label="Business" value={d.business} />
          <Row label="Set up by" value={d.contactName} />
          <Row label="Email" value={d.email} />
          <Row label="Plan" value={d.planName} />
          {d.accountLast4 && <Row label="Bank account" value={`Ending ${d.accountLast4}`} />}
          {d.reference && <Row label="Direct Debit reference" value={d.reference} />}

          <Text style={s.h2}>What you’ll pay</Text>
          {d.setup > 0 && (
            <Row label="First payment" value={`${money(withVat(d.setup + d.monthly))} including VAT (£${d.setup} set-up + £${d.monthly} first month + VAT)`} />
          )}
          <Row label={d.setup > 0 ? 'Every month after that' : 'Every month'} value={`${month} including VAT (£${d.monthly} + VAT)`} />
          <Row label="When payments start" value="Once you’ve approved your home page" />
          <Row
            label="Stopping"
            value={d.minimumMonths > 0 ? `30 days’ notice, after a ${d.minimumMonths}-month minimum` : '30 days’ notice, no minimum term'}
          />

          <Text style={s.h2}>Good to know</Text>
          <Text>
            Stripe collects the payments for WebMinor and emails you before each one. They show as Stripe on your bank
            statement. You’re covered by the Direct Debit Guarantee, so your bank refunds you if a payment is taken in
            error.
          </Text>
          <Text style={{ marginTop: 7 }}>
            If the home page isn’t for you, tell me before you approve it. I’ll cancel the Direct Debit and you’ll have
            paid nothing. The terms you agreed to are at webminor.co.uk/terms/monthly-plans.
          </Text>
          <Text style={{ marginTop: 7 }}>Any questions, ring me on 01752 845258 or email hello@webminor.co.uk.</Text>
          <Text style={{ marginTop: 7, fontWeight: 500 }}>Adam Butcher</Text>
        </View>

        <View style={s.foot} fixed>
          <Text>This confirms your Direct Debit. It isn’t a VAT invoice or proof of payment.</Text>
          <Text>
            WebMinor is a trading name of Able Print Limited, company number 05143261, VAT number 432542811. Unit 3, Gwel
            Avon Business Park, Gilston Road, Saltash, Cornwall, PL12 6TW.
          </Text>
        </View>
      </Page>
    </Document>
  );
}

export const CONFIRMATION_FILENAME = 'WebMinor-Direct-Debit-confirmation.pdf';

export const confirmationPdf = (d: ConfirmationDetails): Promise<Buffer> => renderToBuffer(<DirectDebitConfirmation {...d} />);
