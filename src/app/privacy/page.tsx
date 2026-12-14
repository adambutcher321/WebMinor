import type { Metadata } from "next";
import LegalLayout, {
  LegalSection,
  LegalList,
} from "@/components/legal/LegalLayout";
import { CONTACT, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How WebMinor collects, uses and protects personal information submitted through this website.",
};

const address = `${CONTACT.address.line1}, ${CONTACT.address.line2}, ${CONTACT.address.town}, ${CONTACT.address.county} ${CONTACT.address.postcode}`;

export default function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      intro={`How ${SITE_NAME} handles the information you give us through this website.`}
    >
      <LegalSection heading="Who we are">
        <p>
          {SITE_NAME} is a web design consultancy based at {address}. We are the
          data controller for personal information collected through this
          website — meaning we decide how and why it is used.
        </p>
        <p>
          You can reach us by email at{" "}
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> or by phone on{" "}
          <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>.
        </p>
      </LegalSection>

      <LegalSection heading="What we collect">
        <p>
          We only collect what you choose to send us. If you complete the
          website review or contact form, that is:
        </p>
        <LegalList
          items={[
            <>
              <strong>Your name</strong> — so we know who we are talking to
            </>,
            <>
              <strong>Your phone number and email address</strong> — so we can
              reply
            </>,
            <>
              <strong>Your website address</strong>, if you give one — so we can
              review it
            </>,
            <>
              <strong>Your trade and town</strong> — so our reply is relevant to
              your business
            </>,
          ]}
        />
        <p>
          We do not collect anything else. This site has no analytics, no
          tracking pixels and no advertising technology, so we do not build a
          profile of you or follow you across other websites.
        </p>
      </LegalSection>

      <LegalSection heading="Why we use it, and our lawful basis">
        <p>
          We use your details for one purpose: to respond to your enquiry and,
          if you want to go ahead, to provide the services you have asked about.
        </p>
        <p>
          Our lawful basis is <strong>legitimate interests</strong> — you have
          contacted a business asking for a reply, and replying is what you
          would reasonably expect. Where we go on to work together, we rely on{" "}
          <strong>performance of a contract</strong>.
        </p>
        <p>
          We do not send marketing emails or newsletters, and we do not sell,
          rent or share your details with anyone for marketing purposes.
        </p>
      </LegalSection>

      <LegalSection heading="Who else sees it">
        <p>
          Enquiries submitted through this site are delivered to us by email
          using <strong>Resend</strong>, an email delivery provider, and are
          then held in our business email account. These providers process the
          information on our behalf under contract and may not use it for their
          own purposes.
        </p>
        <p>
          Our website is hosted by a third-party hosting provider, which may
          keep standard server logs including IP addresses for security and
          diagnostics.
        </p>
        <p>
          Some of these providers operate outside the UK. Where information is
          transferred abroad, it is protected by appropriate safeguards such as
          UK adequacy regulations or standard contractual clauses.
        </p>
      </LegalSection>

      <LegalSection heading="How long we keep it">
        <p>
          If your enquiry does not lead to work together, we delete your details
          within <strong>24 months</strong> of our last contact. Where we do work
          together, we keep records for <strong>six years</strong> after the end
          of the engagement, which is the period HMRC requires for business and
          tax records.
        </p>
        <p>
          You can ask us to delete your details sooner at any time — see your
          rights below.
        </p>
      </LegalSection>

      <LegalSection heading="Your rights">
        <p>
          Under UK data protection law you have the right to:
        </p>
        <LegalList
          items={[
            "Ask for a copy of the personal information we hold about you",
            "Ask us to correct anything that is wrong or incomplete",
            "Ask us to delete your information",
            "Ask us to restrict how we use it, or object to our using it",
            "Ask us to transfer it to another provider",
          ]}
        />
        <p>
          To exercise any of these, email{" "}
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>. We will
          respond within one month, and there is no charge.
        </p>
        <p>
          If you are unhappy with how we have handled your information you can
          complain to the Information Commissioner&apos;s Office at{" "}
          <a
            href="https://ico.org.uk/make-a-complaint/"
            target="_blank"
            rel="noopener noreferrer"
          >
            ico.org.uk
          </a>
          , or by calling their helpline on 0303 123 1113. We would appreciate
          the chance to put things right first.
        </p>
      </LegalSection>

      <LegalSection heading="Keeping it secure">
        <p>
          This site is served over an encrypted HTTPS connection, and enquiry
          details are transmitted encrypted. Access to our email account is
          restricted and protected by multi-factor authentication. No system is
          perfectly secure, but we take reasonable steps to protect what you
          send us.
        </p>
      </LegalSection>

      <LegalSection heading="Changes to this policy">
        <p>
          If we change how we handle personal information we will update this
          page and revise the date shown above. Material changes affecting
          people who have already contacted us will be notified directly.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
