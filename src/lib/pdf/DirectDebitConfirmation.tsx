import path from 'node:path';
import { Document, Font, Image, Page, Path, StyleSheet, Svg, Text, View, renderToBuffer } from '@react-pdf/renderer';
import { ukDate, ukDateTime, utc } from '@/lib/directDebit/dates';
import { LOGO, logoAllowed } from '@/lib/directDebit/logo';
import { AUTHORITY, COMPANY, GUARANTEE, INSTRUCTION, NOTICE_DAYS } from '@/lib/directDebit/official';
import { paymentFacts } from '@/lib/directDebit/plans';
import { PAD } from '@/lib/directDebit/signature';
import type { DebitRecord } from '@/lib/directDebit/signUp';
import { STATUS } from '@/lib/directDebit/status';

/* The PDF a customer keeps. It confirms what they set up; the Instruction
   itself is the one they gave on Stripe's page, and this says so. Two pages:
   the facts, then the authorisation and the Guarantee. */

const PDF_DIR = path.join(process.cwd(), 'src/lib/pdf');
Font.register({
  family: 'Grotesk',
  fonts: [400, 500, 700].map((w) => ({ src: path.join(PDF_DIR, `fonts/SpaceGrotesk-${w}.ttf`), fontWeight: w })),
});
Font.registerHyphenationCallback((word) => (word.length > 24 ? word.split('') : [word]));

/* White heading, so a printed copy uses little ink. The brand cyan is too pale to read on paper, so this is a darker one. */
const C = { ink: '#0B0D10', text: '#1A1F26', muted: '#5B6573', line: '#DDE2E8', cyan: '#0A7F96', paper: '#FFFFFF' };
const SIDE = 50;

const s = StyleSheet.create({
  // Set beside the size it belongs to, never on the page itself: react-pdf then draws the live page number as nothing at all.
  page: { fontFamily: 'Grotesk', fontSize: 9.5, color: C.text, backgroundColor: C.paper, paddingBottom: 72 },
  head: { fontSize: 9.5, lineHeight: 1.4, color: C.ink, marginHorizontal: SIDE, paddingTop: 30, paddingBottom: 10, borderBottomWidth: 1.5, borderBottomColor: C.ink },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  lockup: { flexDirection: 'row', alignItems: 'center' },
  company: { fontSize: 8, lineHeight: 1.4, color: C.muted, width: 290 },
  line: { textAlign: 'right' },
  title: { fontSize: 24, fontWeight: 700, lineHeight: 1.1, letterSpacing: -0.5 },
  sub: { marginTop: 7, fontSize: 10.5, color: C.muted },
  body: { fontSize: 9.5, lineHeight: 1.4, paddingHorizontal: SIDE },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3.2, borderBottomWidth: 1, borderBottomColor: C.line },
  label: { width: 150, color: C.muted },
  value: { flex: 1, textAlign: 'right', fontWeight: 500 },
  h2: { fontSize: 12, fontWeight: 700, marginTop: 10, marginBottom: 2 },
  para: { marginTop: 6 },
  quiet: { marginTop: 6, color: C.muted, fontSize: 8.5, lineHeight: 1.4 },
  point: { flexDirection: 'row', marginTop: 6 },
  foot: { lineHeight: 1.4, position: 'absolute', left: SIDE, right: SIDE, bottom: 24, paddingTop: 8, borderTopWidth: 1, borderTopColor: C.line, fontSize: 7.5, color: C.muted },
  number: { position: 'absolute', right: SIDE, bottom: 26, width: 80, fontSize: 7.5, textAlign: 'right', color: C.muted },
});

const Row = ({ label, value }: { label: string; value: string }) => (
  <View style={s.row} wrap={false}>
    <Text style={s.label}>{label}</Text>
    {/* A very long email address shrinks to stay on one line, so it never gains a hyphen. */}
    <Text style={value.length > 56 && !value.includes(' ') ? [s.value, { fontSize: 7.5 }] : s.value}>{value}</Text>
  </View>
);

const Point = ({ mark = '•', children }: { mark?: string; children: string }) => (
  <View style={s.point} wrap={false}>
    <Text style={{ width: 14 }}>{mark}</Text>
    <Text style={{ flex: 1 }}>{children}</Text>
  </View>
);

/** The postcode keeps its two halves on one line. */
const addressLine = (a: DebitRecord['address']) => (a ? [a.line1, a.line2, a.city, a.state, a.postal_code?.replace(/\s+/g, '\u00a0')].filter(Boolean).join(', ') : '');

export const documentReference = (d: DebitRecord, madeAt: Date) => `${d.reference}-${madeAt.toISOString().slice(0, 16).replace(/\D/g, '')}`;

export function DirectDebitConfirmation({ d, madeAt }: { d: DebitRecord; madeAt: Date }) {
  const status = STATUS[d.status];
  const address = addressLine(d.address);
  const logoWidth = 84;
  // Only what this customer really ticked, which was less before 29 December 2026.
  const ticks = [
    d.agreed.debit && `To pay ${COMPANY.trading} by Direct Debit, collected by Stripe.`,
    d.agreed.authority && AUTHORITY.text,
    d.agreed.terms && `That this is for your business, and you agree to the monthly plan terms on our website${d.metadata.terms_version ? ` (version ${d.metadata.terms_version})` : ''}.`,
  ].filter((t): t is string => Boolean(t));
  return (
    <Document title="Direct Debit Instruction Confirmation" subject={d.reference} author="WebMinor" creationDate={madeAt} language="en-GB">
      <Page size="A4" style={s.page}>
        <View style={s.head}>
          <View style={s.top}>
            <View style={s.lockup}>
              {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt */}
              <Image src={path.join(PDF_DIR, 'assets/w-mark.png')} style={{ height: 44, width: 30, marginRight: 8, marginVertical: -6, position: 'relative', top: 5 }} />
              <Text style={{ fontSize: 21, fontWeight: 700, letterSpacing: -0.3 }}>
                Web<Text style={{ color: C.cyan }}>Minor</Text>
              </Text>
            </View>
            <View style={s.company}>
              <Text style={s.line}>{`${COMPANY.trading} is a trading name of ${COMPANY.legal}`}</Text>
              <Text style={s.line}>{`Company number ${COMPANY.number}`}</Text>
              <Text style={s.line}>{COMPANY.office}</Text>
              <Text style={s.line}>{`${COMPANY.phone}, ${COMPANY.email}`}</Text>
              <Text style={s.line}>{COMPANY.site}</Text>
            </View>
          </View>
          <Text style={s.title}>Direct Debit Instruction Confirmation</Text>
          <Text style={s.sub}>{d.signedAt ? `Signed up on ${ukDateTime(d.signedAt)}` : 'Signed up on our website'}. No money was taken when you signed up.</Text>
        </View>

        <View style={s.body}>
          <Text style={s.h2}>Your Direct Debit</Text>
          <Row label="Confirmation reference" value={d.reference} />
          <Row label={`Status on ${ukDate(madeAt)}`} value={status.label} />
          <Text style={[s.quiet, { marginTop: 4, marginBottom: 2 }]}>{status.customer}</Text>
          {d.mandateReference && <Row label="Bank reference" value={d.mandateReference} />}
          <Row label="Collected by" value={`Stripe, for ${COMPANY.trading}`} />
          {d.serviceUserNumber && <Row label="Service User Number" value={`${d.serviceUserNumber} (Stripe’s)`} />}

          <Text style={s.h2}>You</Text>
          <Row label="Business" value={d.business} />
          <Row label="Set up by" value={d.contactName} />
          <Row label="Email" value={d.email} />
          {d.phone && <Row label="Phone" value={d.phone} />}
          {address && <Row label="Billing address" value={address} />}

          {(d.accountName || d.accountLast4) && <Text style={s.h2}>Your bank account</Text>}
          {d.accountName && <Row label="Account name" value={d.accountName} />}
          {d.sortCode && <Row label="Sort code" value={d.sortCode} />}
          {d.accountLast4 && <Row label="Account number" value={`****${d.accountLast4}`} />}

          <Text style={s.h2}>What you’ll pay</Text>
          {paymentFacts(d.plan, d.statementName, NOTICE_DAYS, d.startedAt).map((f) => (
            <Row key={f.label} {...f} />
          ))}
        </View>
        <Foot d={d} madeAt={madeAt} />
      </Page>

      <Page size="A4" style={[s.page, { paddingTop: 34 }]}>
        <View style={s.body}>
          <Text style={[s.h2, { marginTop: 0 }]}>What you agreed to</Text>
          <Text style={s.para}>
            You authorised the Direct Debit on Stripe’s secure bank details page. Stripe holds that Instruction, and this document confirms it. {ticks.length > 1 ? 'On our website you also ticked each of these:' : 'On our website you also ticked this:'}
          </Text>
          {ticks.map((t, i) => (
            <Point key={t} mark={ticks.length > 1 ? `${i + 1}.` : '•'}>{t}</Point>
          ))}
          <Text style={[s.para, { fontWeight: 700 }]}>{INSTRUCTION.title}</Text>
          <Text style={{ marginTop: 3 }}>{INSTRUCTION.text}</Text>

          {d.signature && (
            <View wrap={false}>
              <Text style={s.h2}>Signature for the monthly plan terms</Text>
              {d.signature.path ? (
                <Svg viewBox={`0 0 ${PAD.width} ${PAD.height}`} style={{ width: 135, height: 45, marginTop: 2 }}>
                  <Path d={d.signature.path} stroke={C.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </Svg>
              ) : (
                <Text style={{ fontSize: 14, fontWeight: 500, marginTop: 5 }}>{d.signature.name}</Text>
              )}
              <Text style={s.quiet}>
                {d.signature.path ? 'Drawn' : 'Typed'} by {d.contactName}
                {d.signedAt ? ` on ${ukDateTime(d.signedAt)} UK time (${utc(d.signedAt)})` : ''}.
              </Text>
            </View>
          )}

          <View wrap={false} style={{ marginTop: 12, borderWidth: 1, borderColor: C.text, padding: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 14, fontWeight: 700 }}>{GUARANTEE.title}</Text>
              {logoAllowed() && (
                <Svg viewBox={`0 0 ${LOGO.width} ${LOGO.height}`} style={{ width: logoWidth, height: (logoWidth * LOGO.height) / LOGO.width }}>
                  <Path d={LOGO.d} fill="#000000" stroke="#000000" strokeWidth={LOGO.strokeWidth} />
                </Svg>
              )}
            </View>
            <View style={{ marginTop: 6 }}>
              {GUARANTEE.points.map((p) => (
                <Point key={p}>{p}</Point>
              ))}
            </View>
          </View>

          <Text style={s.h2}>Changing or cancelling</Text>
          <Text style={s.para}>
            {d.startedAt ? '' : 'If the home page isn’t for you, tell me before you approve it. I’ll cancel the Direct Debit and you’ll have paid nothing. '}To change your bank details or cancel later, ring {COMPANY.phone} or email {COMPANY.email}. You can also cancel through your bank at any time. Please tell me too, because cancelling a Direct Debit doesn’t end your plan.
          </Text>
        </View>
        <Foot d={d} madeAt={madeAt} />
      </Page>
    </Document>
  );
}

const Foot = ({ d, madeAt }: { d: DebitRecord; madeAt: Date }) => (
  <>
    <View style={s.foot} fixed>
      <Text>
        This confirms your Direct Debit. It isn’t a VAT invoice or proof of payment. {COMPANY.trading} is a trading name of {COMPANY.legal}, registered in England and Wales, company number {COMPANY.number}, VAT number {COMPANY.vat}. Registered office: {COMPANY.office}.
      </Text>
      <Text style={{ marginTop: 4 }}>
        Document {documentReference(d, madeAt)}, made {ukDateTime(madeAt)}
      </Text>
    </View>
    <Text style={s.number} fixed render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
  </>
);

export const confirmationFilename = (reference: string) => `Direct-Debit-Confirmation-${reference.replace(/\W/g, '')}.pdf`;

export const confirmationPdf = (d: DebitRecord, madeAt = new Date()): Promise<Buffer> => renderToBuffer(<DirectDebitConfirmation d={d} madeAt={madeAt} />);
