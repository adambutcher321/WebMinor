export interface Angles { hour: number; minute: number; second: number }

/** Where the hands sit, in degrees clockwise from twelve. Never wrapped, so a change of time turns them the way a crown would. */
export function handsAt(minutes: number): Angles {
  return { hour: minutes * 0.5, minute: minutes * 6, second: 0 };
}

/** Seconds since the last twelve o'clock, which is all a watch knows. */
export function secondsRound(d: Date): number {
  return (d.getHours() % 12) * 3600 + d.getMinutes() * 60 + d.getSeconds() + d.getMilliseconds() / 1000;
}

/** 14 -> "2 pm" */
export function hourName(h: number): string {
  return `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
}
