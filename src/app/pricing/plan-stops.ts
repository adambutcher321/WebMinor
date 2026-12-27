/* Where each plan's machine stands in public/world/pricing-island.webp, in the
   picture's own pixels at 1800 x 1196. The view flies from one to the next.

   cx, top, foot: the machine's middle, its highest point and its base.
   tall: its height on a computer screen, as a share of the window's height. It
   grows with the plan, so the picture says "more" before the words do.
   aside: how far the price stands to one side of the machine, as a share of
   the window's width, where a neighbour would otherwise cover it.
   glow: the light in its window or engine. */

export const ISLAND = { width: 1800, height: 1196 };

export interface PlanStop {
  cx: number;
  top: number;
  foot: number;
  tall: number;
  aside: number;
  glow: { x: number; y: number; r: number; warm?: boolean };
}

export const planStops: Record<string, PlanStop> = {
  free: { cx: 383, top: 556, foot: 800, tall: 0.27, aside: -0.085, glow: { x: 367, y: 742, r: 120 } },
  starter: { cx: 630, top: 376, foot: 745, tall: 0.32, aside: -0.075, glow: { x: 600, y: 645, r: 170 } },
  growth: { cx: 937, top: 203, foot: 680, tall: 0.37, aside: -0.045, glow: { x: 902, y: 530, r: 220 } },
  dominate: { cx: 1375, top: 64, foot: 740, tall: 0.41, aside: 0, glow: { x: 1375, y: 690, r: 330, warm: true } },
};

export interface View {
  /** Picture scale, and where its top left corner sits. */
  z: number;
  x: number;
  y: number;
  /** The big price: middle, foot and type size. */
  px: number;
  py: number;
  fs: number;
}

/** Below this the plans sit under the picture instead of beside it. */
export const NARROW = 900;

/** The view that stands a plan's machine in its place, for a window this size. */
export function viewOf(stop: PlanStop, w: number, h: number): View {
  const narrow = w <= NARROW;
  const foot = h * (narrow ? 0.43 : 0.67);
  const x = w * (narrow ? 0.5 : 0.67);
  const z = Math.min((stop.tall * (narrow ? 0.72 : 1) * h) / (stop.foot - stop.top), 1.35);
  const fs = h * (narrow ? 0.085 : 0.215);
  return {
    z,
    x: x - stop.cx * z,
    y: foot - stop.foot * z,
    px: x + stop.aside * (narrow ? 1.7 : 1) * w,
    // The machine's top just covers the feet of the figures.
    py: foot - (stop.foot - stop.top) * z + fs * 0.1,
    fs,
  };
}

/** The whole island, where the first flight starts. */
export function wholeIsland(target: View, w: number, h: number): View {
  const z = (w / ISLAND.width) * (w <= NARROW ? 1 : 0.8);
  return { ...target, z, x: (w - ISLAND.width * z) / 2, y: h * 0.42 - (ISLAND.height / 2) * z };
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Part way through a flight. `dip` pulls the view back mid-way, so a visitor
 *  sees where they are going rather than sliding along the ground. */
export function between(from: View, to: View, t: number, w: number, h: number, dip: number): View {
  const k = ease(t);
  const mix = (a: number, b: number) => a + (b - a) * k;
  const z0 = mix(from.z, to.z);
  const z = z0 * (1 - Math.sin(Math.PI * k) * dip);
  const [ax, ay] = [w * 0.6, h * 0.5];
  return {
    z,
    x: ax - ((ax - mix(from.x, to.x)) / z0) * z,
    y: ay - ((ay - mix(from.y, to.y)) / z0) * z,
    px: mix(from.px, to.px),
    py: mix(from.py, to.py),
    fs: mix(from.fs, to.fs),
  };
}

export const eased = ease;
