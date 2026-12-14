import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout, {
  LegalSection,
  LegalList,
} from "@/components/legal/LegalLayout";
import { CONTACT, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms on which WebMinor provides this website and its web design services.",
};

const address = `${CONTACT.address.line1}, ${CONTACT.address.line2}, ${CONTACT.address.town}, ${CONTACT.address.county} ${CONTACT.address.postcode}`;

export default function TermsPage() {
  return (
    <LegalLayout
      title="Terms of Service"
      intro={`The terms on which ${SITE_NAME} provides this website and its services.`}
    >
      <LegalSection heading="About these terms">
        <p>
          This website is operated by {SITE_NAME}, based at {address}. By using
          this site you accept these terms. If you do not accept them, please do
          not use the site.
        </p>
        <p>
          These terms govern your use of the website itself. Any work we carry
          out for you is governed by a separate written proposal and agreement,
          which takes precedence over this page if the two ever conflict.
        </p>
      </LegalSection>

      <LegalSection heading="Using this website">
        <p>You agree not to:</p>
        <LegalList
          items={[
            "Use the site for any unlawful purpose",
            "Attempt to gain unauthorised access to the site or its systems",
            "Introduce malicious code, or attempt to disrupt the service",
            "Submit false details, or another person's details, through our forms",
            "Scrape, copy or republish substantial parts of the site without permission",
          ]}
        />
      </LegalSection>

      <LegalSection heading="Enquiries and quotations">
        <p>
          Prices shown on this website are indicative starting points, not
          offers capable of acceptance. A binding price is only the one set out
          in a written proposal we send you for your specific project.
        </p>
        <p>
          Submitting an enquiry does not create a contract or oblige either of
          us to proceed. We aim to respond to enquiries promptly, but response
          times mentioned on the site are targets rather than guarantees.
        </p>
      </LegalSection>

      <LegalSection heading="Our work and examples">
        <p>
          Client websites shown on this site are real projects, live at the time
          of writing. They are shown to illustrate our work. Client sites may
          change or be taken down after we hand over, and we are not responsible
          for changes made after a project ends.
        </p>
        <p>
          Any facts quoted about a client&apos;s business are drawn from their
          own published website and were accurate when recorded.
        </p>
      </LegalSection>

      <LegalSection heading="Intellectual property">
        <p>
          The design, text, code and graphics of this website belong to{" "}
          {SITE_NAME} unless stated otherwise, and are protected by copyright.
          You may view and print pages for your own reference, but you may not
          reproduce or republish them commercially without our written consent.
        </p>
        <p>
          Client names, logos and screenshots remain the property of their
          respective owners and are shown with permission.
        </p>
      </LegalSection>

      <LegalSection heading="Accuracy and availability">
        <p>
          We take care to keep this site accurate and up to date, but we do not
          guarantee that it is free from errors or that it will always be
          available. We may change, suspend or withdraw any part of the site
          without notice.
        </p>
        <p>
          Content on this site is general information, not professional advice
          for your particular circumstances. Where we refer to legal
          obligations — such as waste regulations or data protection duties —
          you should confirm how they apply to your own business.
        </p>
      </LegalSection>

      <LegalSection heading="Liability">
        <p>
          Nothing in these terms limits our liability for death or personal
          injury caused by negligence, for fraud, or for anything else that
          cannot lawfully be limited.
        </p>
        <p>
          Subject to that, we are not liable for any indirect or consequential
          loss, or for loss of profit, revenue, business or data, arising from
          your use of this website.
        </p>
        <p>
          If you are using the site as a consumer rather than for business
          purposes, your statutory rights are unaffected.
        </p>
      </LegalSection>

      <LegalSection heading="Links to other sites">
        <p>
          Where we link to other websites, including those of our clients, we do
          so for information. We have no control over their content and accept
          no responsibility for it.
        </p>
      </LegalSection>

      <LegalSection heading="Governing law">
        <p>
          These terms are governed by the law of England and Wales, and the
          courts of England and Wales have exclusive jurisdiction over any
          dispute arising from them.
        </p>
      </LegalSection>

      <LegalSection heading="Contact">
        <p>
          Questions about these terms? Email{" "}
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> or call{" "}
          <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>. See also our{" "}
          <Link href="/privacy">Privacy Policy</Link> and{" "}
          <Link href="/cookies">Cookie Policy</Link>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
