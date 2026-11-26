import { describe, expect, it } from "vitest";
import { tradePages } from "./tradePages";
import { tradeLinks } from "./tradeLinks";
import { pricingTiers } from "./pricing";

describe("trade pages", () => {
  it("match the light link list the footer uses", () => {
    expect(tradeLinks.map((t) => [t.slug, t.name])).toEqual(tradePages.map((t) => [t.slug, t.name]));
  });

  it("only quote prices that are on the pricing page", () => {
    const allowed = new Set(["£25", "£50", "£89", ...pricingTiers.flatMap((t) => [`£${t.setupFee}`, `£${t.monthlyFee}`])]);
    for (const page of tradePages) {
      const text = JSON.stringify(page);
      for (const price of text.match(/£\d+/g) ?? []) {
        expect(allowed.has(price), `${page.slug}: ${price}`).toBe(true);
      }
    }
  });

  it("keep meta descriptions short enough for a search result", () => {
    for (const page of tradePages) expect(page.metaDescription.length, page.slug).toBeLessThanOrEqual(165);
  });
});
