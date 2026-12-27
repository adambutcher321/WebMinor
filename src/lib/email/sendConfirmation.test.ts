import { describe, expect, it } from "vitest";
import { HOME_PAGE_OFFER, REPLY_TIME, WEBSITE_REVIEW_OFFER } from "@/data/offers";
import { confirmationEmail, greetingName } from "./sendConfirmation";

describe("the automatic reply", () => {
  it("greets by first name", () => {
    expect(greetingName("  Siân Jones ")).toBe("Siân");
    expect(greetingName("O’Neill")).toBe("O’Neill");
  });

  it("repeats nothing else a stranger could type", () => {
    for (const bad of ["https://bad.example", "www.bad.example", "<b>hi</b>", "", "x".repeat(40), "win£500"]) {
      expect(greetingName(bad)).toBe("");
      const { subject, text } = confirmationEmail("buy now bad.example", bad);
      expect(text).toMatch(/^Hello,/);
      expect(subject + text).not.toContain("bad.example");
    }
  });

  it("says what happens next for the offer they chose, with the site's one reply time", () => {
    const design = confirmationEmail(HOME_PAGE_OFFER.name, "Sam").text;
    const review = confirmationEmail(WEBSITE_REVIEW_OFFER.name, "Sam").text;
    expect(design).toContain("private link");
    expect(review).toContain("look over your website");
    for (const t of [design, review]) expect(t).toContain(REPLY_TIME);
  });
});
