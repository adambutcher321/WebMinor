import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { pricingTiers } from "@/data/pricing";
import { between, planStops, viewOf, wholeIsland } from "./plan-stops";

const screens = [
  [1440, 860],
  [1920, 1080],
  [1024, 700],
  [820, 1180],
  [390, 800],
  [360, 640],
];

describe("the pricing flight", () => {
  it("has a machine for every plan, and no spare ones", () => {
    expect(Object.keys(planStops).sort()).toEqual(pricingTiers.map((t) => t.slug).sort());
  });

  it("has its pictures", () => {
    for (const f of ["pricing-island.webp", "pricing-island-m.webp"]) {
      expect(existsSync(join(process.cwd(), "public/world", f))).toBe(true);
    }
  });

  it("keeps the big price below the menu and on the screen", () => {
    for (const [w, h] of screens) {
      for (const tier of pricingTiers) {
        const v = viewOf(planStops[tier.slug], w, h);
        const wide = v.fs * 0.6 * `£${tier.monthlyFee}`.length;
        expect(v.py - v.fs * 0.8, `${tier.name} at ${w}x${h}`).toBeGreaterThan(w > 900 ? 56 : 76);
        expect(v.px - wide / 2).toBeGreaterThan(0);
        expect(v.px + wide / 2).toBeLessThan(w);
      }
    }
  });

  it("starts and lands exactly where it should", () => {
    const a = viewOf(planStops.free, 1440, 860);
    const b = viewOf(planStops.dominate, 1440, 860);
    for (const [t, end] of [[0, a], [1, b]] as const) {
      const v = between(a, b, t, 1440, 860, 0.16);
      for (const k of Object.keys(end) as (keyof typeof end)[]) expect(v[k]).toBeCloseTo(end[k], 6);
    }
    expect(wholeIsland(a, 1440, 860).z).toBeLessThan(a.z);
  });
});
