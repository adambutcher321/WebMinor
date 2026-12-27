import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FILE_HEAD, nearest, readFrames } from './framePack';
import { ANGLES, frameAt } from './turning';

function packed(frames: [number, number[]][]) {
  const size = frames.reduce((n, [, d]) => n + 16 + d.length, 0);
  const out = new Uint8Array(size);
  const view = new DataView(out.buffer);
  let at = 0;
  for (const [i, d] of frames) {
    view.setUint32(at, i, true);
    view.setUint32(at + 4, d.length, true);
    view.setUint32(at + 8, 30 + i, true);
    view.setUint32(at + 12, 40 + i, true);
    out.set(d, at + 16);
    at += 16 + d.length;
  }
  return out;
}

describe('readFrames', () => {
  const bytes = packed([[0, [1, 2, 3]], [16, [4, 5]]]);

  it('reads whole frames and says where it stopped', () => {
    const seen: [number, number[]][] = [];
    expect(readFrames(bytes, 0, (i, d) => seen.push([i, [...d]]))).toBe(bytes.length);
    expect(seen).toEqual([[0, [1, 2, 3]], [16, [4, 5]]]);
  });

  it('says where each trimmed frame belongs in the picture', () => {
    const seen: [number, number][] = [];
    readFrames(bytes, 0, (_, __, spot) => seen.push([spot.left, spot.top]));
    expect(seen).toEqual([[30, 40], [46, 56]]);
  });

  it('leaves a frame that has only partly arrived for next time', () => {
    const seen: number[] = [];
    const at = readFrames(bytes.slice(0, bytes.length - 1), 0, (i) => seen.push(i));
    expect(seen).toEqual([0]);
    expect(at).toBe(19);
  });
});

describe('nearest', () => {
  it('finds the closest frame that is ready, in either direction', () => {
    const ready = new Set([0, 16, 32]);
    const has = (i: number) => ready.has(i);
    expect(nearest(16, 40, has)).toBe(16);
    expect(nearest(20, 40, has)).toBe(16);
    expect(nearest(27, 40, has)).toBe(32);
    expect(nearest(5, 40, () => false)).toBe(-1);
    expect(nearest(39, 40, has)).toBe(32);
    expect(nearest(39, 40, has, true)).toBe(0);
  });
});

describe('the turning watches', () => {
  it('have a frame for every degree they sway through, and one close by anywhere else', () => {
    expect(ANGLES).toHaveLength(113);
    expect(ANGLES[frameAt(0)]).toBe(0);
    for (let a = -32; a <= 32; a++) expect(ANGLES[frameAt(a)]).toBe(a);
    for (let a = -180; a <= 180; a++) expect(Math.abs(ANGLES[frameAt(a)] - a)).toBeLessThanOrEqual(4);
  });
});

describe('the frame files', () => {
  it.each([['film-wide', 132], ['film-wide-large', 132], ['film-tall', 110], ['turn-rose', ANGLES.length], ['turn-steel', ANGLES.length], ['turn-noir', ANGLES.length]])(
    '%s holds every one of its %i frames',
    (name, count) => {
      const file = join(process.cwd(), 'public/demo/kerrow', `${name}.bin`);
      expect(existsSync(file)).toBe(true);
      const bytes = new Uint8Array(readFileSync(file));
      expect(new DataView(bytes.buffer).getUint32(0, true)).toBe(count);
      const seen = new Set<number>();
      expect(readFrames(bytes, FILE_HEAD, (i) => seen.add(i))).toBe(bytes.length);
      expect(seen.size).toBe(count);
    },
  );
});
