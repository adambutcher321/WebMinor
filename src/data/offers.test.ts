import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { hasOwnGround } from "@/components/sections/PageBackground";
import { pricingTiers } from "./pricing";
import { HOME_PAGE_OFFER, REPLY_TIME, WEBSITE_REVIEW_OFFER } from "./offers";

/** Every page, component and data file except the demo brands and the tests. */
function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return e.name === "demo" || e.name === "launch" ? [] : sources(path);
    return /\.tsx?$/.test(e.name) && !/\.test\./.test(e.name) ? [path] : [];
  });
}

const files = sources(join(process.cwd(), "src")).map((path) => ({ path, text: readFileSync(path, "utf8") }));
const using = (re: RegExp) => files.filter((f) => re.test(f.text)).map((f) => f.path);

describe("the offer", () => {
  it("makes one reply promise, from both forms", () => {
    expect(HOME_PAGE_OFFER.next).toContain(REPLY_TIME);
    expect(WEBSITE_REVIEW_OFFER.next).toContain(REPLY_TIME);
    expect(using(/under 2 hours|within (2|two) hours(?! ")|same working\s+day/i).filter((p) => !p.endsWith("blog.ts"))).toEqual([]);
  });

  it("never calls the website free, because it only comes with paid hosting", () => {
    expect(using(/design(ed)? (is|was|the site|the website|websites)? ?free\b|\bfree design\b|claim (my|your) free|design free,/i)
      // The comparison page's address and name wait on a look at its search traffic.
      .filter((p) => !p.includes("free-website-design-vs"))).toEqual([]);
    expect(pricingTiers[0].name).not.toMatch(/free/i);
  });
});

describe("the page background", () => {
  it("is one still, not a sequence, and leaves pages with their own artwork alone", () => {
    expect(using(/\/frames\/frame_/)).toEqual([]);
    expect(hasOwnGround("/case-studies")).toBe(false);
    expect(hasOwnGround("/web-design/plymouth")).toBe(false);
    for (const path of ["/", "/pricing", "/services/local-seo", "/demo/klik"]) expect(hasOwnGround(path)).toBe(true);
  });
});
