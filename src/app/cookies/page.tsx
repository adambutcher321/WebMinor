import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout, {
  LegalSection,
  LegalList,
} from "@/components/legal/LegalLayout";
import { CONTACT, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "This website does not use cookies, analytics or tracking technology. Here is what that means.",
};

export default function CookiesPage() {
  return (
    <LegalLayout
      title="Cookie Policy"
      intro="The short version: this website does not use cookies."
    >
      <LegalSection heading="We do not use cookies">
        <p>
          {SITE_NAME} does not set cookies on this website. We do not use
          analytics, advertising pixels, session trackers, heatmaps or any other
          technology that stores information on your device or follows you
          between sites.
        </p>
        <p>
          That is why you have not been shown a cookie banner. Under the Privacy
          and Electronic Communications Regulations consent is only needed for
          non-essential storage, and we do not use any.
        </p>
      </LegalSection>

      <LegalSection heading="What that means for you">
        <LegalList
          items={[
            "No consent banner to dismiss",
            "No tracking of which pages you visit, or for how long",
            "No profile built from your browsing",
            "No data shared with advertising networks",
            "Nothing stored on your device by this site",
          ]}
        />
      </LegalSection>

      <LegalSection heading="Things outside our control">
        <p>
          Our hosting provider keeps standard server logs, which may include
          your IP address, browser type and the pages requested. These are used
          to keep the site running and secure, not to track you, and are not
          cookies.
        </p>
        <p>
          Some pages link out to other websites — our clients&apos; sites,
          Google, the Information Commissioner&apos;s Office and similar. Once
          you follow a link you are on someone else&apos;s site, with their
          cookie practices. We have no control over those, and we would
          encourage you to read their policies.
        </p>
      </LegalSection>

      <LegalSection heading="If this changes">
        <p>
          If we ever add analytics or another technology that requires cookies,
          we will update this page first and ask for your consent before
          anything is set. We will not add tracking quietly.
        </p>
        <p>
          Questions? Email{" "}
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> or read our{" "}
          <Link href="/privacy">Privacy Policy</Link> for how we handle
          information you send us.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
