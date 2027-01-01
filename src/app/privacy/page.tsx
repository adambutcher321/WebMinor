import type { Metadata } from "next";
import LegalPageLayout, { type LegalSection } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How WebMinor collects, uses, and protects your personal information, and your rights under UK GDPR.",
};

const sections: LegalSection[] = [
  {
    title: "Who we are",
    body: (
      <p>
        WebMinor is a trading name of Able Print Limited, a company
        registered in England and Wales under company number 05143261. Our
        registered office is Unit 3, Gwel Avon Business Park, Gilston Road,
        Saltash, Cornwall, PL12 6TW, and our VAT number is 432542811. For
        the purposes of data protection law, Able Print Limited is the
        &ldquo;data controller&rdquo; of the personal information described
        in this policy. Any questions about
        this policy or how we handle your data can be directed to{" "}
        <a href="mailto:hello@webminor.co.uk" className="text-[#40E0FF]">
          hello@webminor.co.uk
        </a>
        .
      </p>
    ),
  },
  {
    title: "Information we collect",
    body: (
      <p>
        We collect information you give us directly — for example your name,
        email address, phone number, business name, and website address when
        you submit a contact form, request a free website review, or get in
        touch by phone, email or WhatsApp. We also collect limited technical
        information automatically when you visit our website, such as your
        IP address, browser and device type, pages viewed, and how you
        arrived at the site. We count visits without cookies, and we only
        learn how you arrived if you send us a form — see our{" "}
        <a href="/cookies" className="text-[#40E0FF]">
          Cookie Policy
        </a>{" "}
        for details. If you give an email address on a contact form, we send
        one automatic email to it to confirm your message arrived.
      </p>
    ),
  },
  {
    title: "How we use your information",
    body: (
      <p>
        We use your information to respond to enquiries and provide the free
        website reviews you request; discuss and deliver the services you
        engage us for; send you information you&apos;ve asked for about our
        services; understand how visitors use our website so we can improve
        it; and meet our legal and accounting obligations. We do not sell
        your personal information to third parties, and we will only use
        your details for marketing if you&apos;ve given us permission to do
        so — you can opt out at any time.
      </p>
    ),
  },
  {
    title: "The free website health check",
    body: (
      <>
        <p>
          When you use the health check on our website, you give us a web
          address. We read that website&apos;s public pages, ask Google&apos;s
          PageSpeed service to test how fast it loads (Google receives the web
          address, nothing else), and look up when the domain was registered
          and when it expires in the public domain registry. The results are
          shown to you on screen. We don&apos;t keep the results on our
          website or in a database.
        </p>
        <p>
          If you ask for the full report as a PDF, you also give us your email
          address. We use it to email you the report, and we send a copy of
          the same email to our own inbox so we can follow up once to see
          whether you&apos;d like help with anything in it. We don&apos;t add
          you to a mailing list. Those emails are kept like any other
          enquiry (see &ldquo;How long we keep your information&rdquo;), and
          you can ask us to delete them at any time. We rely on your request
          for the report, and on our legitimate interest in replying to
          it, as the legal basis for this.
        </p>
        <p>
          To stop the tool being misused, our server briefly notes the IP
          address of each request so it can limit how many checks one person
          runs in an hour. This is held in memory for about an hour and is
          not stored.
        </p>
      </>
    ),
  },
  {
    title: "Paying by Direct Debit",
    body: (
      <>
        <p>
          When you set up a Direct Debit on our website, we ask for your
          business name, your name, your email address and, if you want to
          give it, your phone number. We ask whether you can approve payments
          from the account on your own. You also sign the plan terms by typing
          your name or drawing your signature. We pass all of this to Stripe,
          the company that collects our payments, with the plan and price you
          chose and a record of what you agreed to: the boxes you ticked, the
          version of each document, the date and time, and your IP address. We
          keep that record so either of us can show what was agreed.
        </p>
        <p>
          We use your signature only as proof that you agreed to the plan
          terms. It isn&apos;t used to identify you in any other way.
        </p>
        <p>
          You enter your bank details and address on Stripe&apos;s own page,
          not on our website. In our Stripe account we can see your sort code
          and the last four digits of your account number, but never the full
          number. Stripe uses your details to set up the Direct Debit, take
          the payments, email you about them and check for fraud. It is
          responsible in its own right for some of that, as set out in{" "}
          <a
            href="https://stripe.com/gb/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#40E0FF]"
          >
            Stripe&apos;s privacy policy
          </a>
          .
        </p>
        <p>
          We email you a confirmation as a PDF, using Resend to send it. It
          shows only the last digits of your sort code and account number.
        </p>
        <p>
          We rely on our contract with you to do this, and on our legitimate
          interest in keeping a record of what was agreed. We keep these
          details for as long as we keep other client data (see &ldquo;How
          long we keep your information&rdquo;).
        </p>
      </>
    ),
  },
  {
    title: "Paying by card",
    body: (
      <>
        <p>
          If we send you a link to pay for something, its page asks for your
          name, your email address and, if you want to give it, your business
          name. We may have filled some of these in for you. You enter your
          card details and billing address on Stripe&apos;s own page, not on
          our website, and we never see your full card number.
        </p>
        <p>
          We pass your details and what you&apos;re buying to Stripe, which
          takes the payment and checks for fraud. It is responsible in its
          own right for some of that, as set out in{" "}
          <a
            href="https://stripe.com/gb/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#40E0FF]"
          >
            Stripe&apos;s privacy policy
          </a>
          . We email you a receipt, using Resend to send it. If you use a
          discount code, we note that you used it.
        </p>
        <p>
          Anyone who has your link can open its page, so don&apos;t pass it
          on. Before you pay, it can show the name and email address we
          filled in. We rely on our contract with you to take the payment,
          and on the law for keeping records of it for tax.
        </p>
      </>
    ),
  },
  {
    title: "Our legal basis for processing your data",
    body: (
      <p>
        We process your personal data on one or more of the following legal
        bases: <em>consent</em>{" "}
        (for example, when you submit a contact form or opt in to
        marketing); <em>legitimate interests</em>{" "}
        (for example, responding to enquiries and improving our website,
        provided this doesn&apos;t override your rights); and{" "}
        <em>contract</em>{" "}
        (where processing is necessary to deliver a service you&apos;ve
        engaged us for).
      </p>
    ),
  },
  {
    title: "Sharing your information",
    body: (
      <p>
        We work with a small number of trusted third-party providers to run
        our business and deliver our services: Vercel hosts this website
        and counts page visits without cookies (Vercel Web Analytics);
        Resend delivers the emails our forms and the health check send;
        Microsoft 365 holds our email inbox; Stripe sets up Direct Debits,
        collects our monthly payments and takes card payments; Google provides the PageSpeed
        speed test and, if you leave us a review, Google reviews; and we use
        accounting software for invoicing. These providers only access the
        information they need to perform their function and are required to
        keep it secure. We do not share your information with third parties for
        their own marketing purposes.
      </p>
    ),
  },
  {
    title: "How long we keep your information",
    body: (
      <p>
        We keep enquiry and contact information for as long as needed to
        respond to your enquiry and for a reasonable period afterwards in
        case you get back in touch, and client data for the duration of our
        engagement plus a period afterwards to meet our legal, accounting,
        and tax obligations (typically up to 7 years). We periodically
        review the data we hold and delete or anonymise information we no
        longer need.
      </p>
    ),
  },
  {
    title: "Your rights",
    body: (
      <>
        <p>Under UK GDPR you have the right to:</p>
        <ul className="list-disc list-inside space-y-1 marker:text-[#40E0FF]">
          <li>access the personal data we hold about you;</li>
          <li>have inaccurate data corrected;</li>
          <li>have your data deleted in certain circumstances;</li>
          <li>restrict or object to our processing of your data;</li>
          <li>receive a copy of your data in a portable format; and</li>
          <li>
            withdraw consent at any time where we rely on consent to process
            your data.
          </li>
        </ul>
        <p>
          To exercise any of these rights, contact us at{" "}
          <a href="mailto:hello@webminor.co.uk" className="text-[#40E0FF]">
            hello@webminor.co.uk
          </a>
          . If you&apos;re unhappy with how we&apos;ve handled your data, you
          also have the right to complain to the Information
          Commissioner&apos;s Office (ICO) at{" "}
          <a
            href="https://ico.org.uk"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#40E0FF]"
          >
            ico.org.uk
          </a>
          .
        </p>
      </>
    ),
  },
  {
    title: "Cookies",
    body: (
      <p>
        Our website sets no cookies unless you set up a Direct Debit, when one
        lets you open your confirmation for an hour. It keeps one short note in your
        browser of how you arrived, which is deleted when you close the tab,
        and we count visits with Vercel Web Analytics, which stores nothing
        on your device. Full details are in our{" "}
        <a href="/cookies" className="text-[#40E0FF]">
          Cookie Policy
        </a>
        .
      </p>
    ),
  },
  {
    title: "Keeping your information secure",
    body: (
      <p>
        We use appropriate technical and organisational measures to protect
        your personal information against unauthorised access, loss, or
        misuse, including secure hosting, encrypted connections (HTTPS), and
        access controls. No method of transmission over the internet is
        completely secure, but we work to protect your information to a high
        standard.
      </p>
    ),
  },
  {
    title: "Where your data is stored",
    body: (
      <p>
        Some of the providers above, including Vercel, Resend, Stripe and
        Google, are based in the United States or may process your
        information there. Where data leaves the UK, it is protected by the safeguards
        UK law requires, such as the UK&ndash;US data bridge or the
        International Data Transfer Addendum to Standard Contractual
        Clauses, which these providers offer as part of their terms.
      </p>
    ),
  },
  {
    title: "Changes to this policy",
    body: (
      <p>
        We may update this Privacy Policy from time to time to reflect
        changes in our practices or legal requirements. The date at the top
        of this page shows when it was last revised. We encourage you to
        review it periodically.
      </p>
    ),
  },
  {
    title: "Contact us",
    body: (
      <p>
        If you have any questions about this Privacy Policy or how we handle
        your personal data, please contact us: Email{" "}
        <a href="mailto:hello@webminor.co.uk" className="text-[#40E0FF]">
          hello@webminor.co.uk
        </a>
        , Phone{" "}
        <a href="tel:01752845258" className="text-[#40E0FF]">
          01752 845258
        </a>
        , Post Unit 3, Gwel Avon Business Park, Gilston Road, Saltash,
        Cornwall, PL12 6TW.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      eyebrow="Legal"
      title="Privacy"
      titleAccent="Policy"
      intro="How we collect, use, and protect your personal information when you visit our website or get in touch with us."
      lastUpdated="1 January 2027"
      sections={sections}
    />
  );
}
