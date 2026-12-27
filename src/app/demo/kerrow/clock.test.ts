import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { METALS } from './choice';
import { handsAt, hourName, secondsRound } from './clock';

describe('the watch that tells the time', () => {
  it('puts the hands where a watch would', () => {
    expect(handsAt(3 * 60)).toEqual({ hour: 90, minute: 1080, second: 0 });
    expect(handsAt(10 * 60 + 8).hour % 360).toBe(304);
    expect(handsAt(10 * 60 + 8).minute % 360).toBe(48);
  });
  it('knows how far round it is, morning or afternoon', () => {
    expect(secondsRound(new Date(2026, 0, 1, 1, 0, 30))).toBe(3630);
    expect(secondsRound(new Date(2026, 0, 1, 13, 0, 30))).toBe(3630);
  });
  it('names the hours', () => {
    expect([10, 12, 14].map(hourName)).toEqual(['10 am', '12 pm', '2 pm']);
  });
  it('has a face and three hands in every metal', () => {
    for (const m of METALS) for (const part of ['face', 'hour', 'minute', 'second']) {
      expect(existsSync(join(process.cwd(), `public/demo/kerrow/${part}-${m.id}.webp`)), `${part}-${m.id}`).toBe(true);
    }
  });
});
