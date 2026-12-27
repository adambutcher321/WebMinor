import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/* The homepage flight joins eleven clips into one film (public/world/scrub-engine.js).
   These catch a replaced or re-encoded clip that would break it. */

type Clip = { width: number; height: number; description: Uint8Array; runs: { first: number; samples: { key: boolean }[] }[]; runOf: number[] };
const engine = readFileSync('public/world/scrub-engine.js', 'utf8');
const readMp4 = new Function(`${engine}; return readMp4;`)() as (data: ArrayBuffer) => Clip;
const open = (file: string) => {
  const b = readFileSync(`public/world/vid/${file}`);
  return readMp4(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer);
};
const files = readdirSync('public/world/vid').filter((f) => f.endsWith('.mp4'));

describe('homepage film', () => {
  it.each([
    ['full size', files.filter((f) => !/-[mp]\.mp4$/.test(f))],
    ['tablet', files.filter((f) => f.endsWith('-m.mp4'))],
    ['upright phone', files.filter((f) => f.endsWith('-p.mp4'))],
  ])('has a matching set of %s clips', (_name, set) => {
    expect(set).toHaveLength(11);
    const clips = set.map(open);
    for (const c of clips) {
      // One decoder plays them all, so they must share its settings.
      expect([c.width, c.height, ...c.description]).toEqual([clips[0].width, clips[0].height, ...clips[0].description]);
      // Short runs are what make scrubbing quick.
      expect(Math.max(...c.runs.map((r) => r.samples.length))).toBeLessThanOrEqual(8);
      expect(c.runs.every((r) => r.samples[0].key)).toBe(true);
    }
  });

  it('only uses frames that exist', () => {
    const home = readFileSync('src/app/HomeWorld.tsx', 'utf8');
    const dives = [...home.matchAll(/vid\/(\w+)-p\.mp4', range: \[(\d+), (\d+)\]/g)].map((m) => [m[1], +m[2], +m[3]] as const);
    const flights = [...home.match(/CONNECTOR_RANGES = \[(.+)\];/)![1].matchAll(/\[(\d+), (\d+)\]/g)].map((m, i) => [`conn${i + 1}`, +m[1], +m[2]] as const);
    expect(dives).toHaveLength(6);
    expect(flights).toHaveLength(5);
    for (const [name, a, b] of [...dives, ...flights]) for (const kind of ['', '-m', '-p']) {
      expect(a).toBeLessThan(b);
      expect(b).toBeLessThan(open(`${name}${kind}.mp4`).runOf.length);
    }
  });
});
