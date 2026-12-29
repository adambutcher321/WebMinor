import { expect, it } from "vitest";
import { cleanEvent } from "./SiteAnalytics";

const visit = (path: string) => cleanEvent({ type: "pageview", url: `https://x.test${path}` })?.url;

it("never counts the private pages, or keeps anything after the ? on the sign-up", () => {
  for (const path of ["/admin/direct-debits/cus_1", "/start/payments?customer=cus_1&token=t", "/start/done?session_id=cs_1"]) {
    expect(visit(path)).toBeUndefined();
  }
  expect(visit("/start/growth?email=a@b.uk")).toBe("https://x.test/start/growth");
  expect(visit("/pricing?utm_source=x")).toBe("https://x.test/pricing?utm_source=x");
});
