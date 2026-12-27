/** How far each way the watches turn by themselves, in degrees. */
export const SWAY = 32;

const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by);

/**
 * Where each turning frame looks from, left to right: every degree across the
 * front, so the sway is smooth, and every six round the back, which is only seen
 * when a visitor drags. scripts/kerrow-watch/film.py has the same list.
 */
export const ANGLES = [...steps(-178, -38, 6), ...steps(-SWAY, SWAY, 1), ...steps(38, 176, 6)];

/** The frame filmed closest to an angle. */
export function frameAt(angle: number): number {
  let best = 0;
  ANGLES.forEach((a, i) => { if (Math.abs(a - angle) < Math.abs(ANGLES[best] - angle)) best = i; });
  return best;
}
