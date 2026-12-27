/*
  Plays a set of still frames held in one file, by frame number.

  The film is scrubbed by the scroll bar, so what matters is getting any frame
  on screen quickly, in either direction. A video has to be decoded forwards
  from its last key frame; a WebP frame stands alone. The frames also keep their
  transparency, which is what lets the brand name sit behind the watch.

  File layout (scripts/kerrow-watch/pack.py writes it):
    u32 frame count, u32 width, u32 height, then for each frame:
    u32 frame number, u32 length, u32 left, u32 top, bytes.
  Each frame is trimmed to the watch, and left/top say where it goes back. Most
  of the picture is empty, so this is a good deal less to unpack.
  Frames are stored coarse to fine (every 16th, then every 8th…), so a visitor
  who scrolls before it has all arrived still sees the whole movement.
*/

type Picture = ImageBitmap | HTMLImageElement;

/** How many decoded frames to hold. Each is several megabytes once unpacked. */
const KEEP = 18;
const AT_ONCE = 3;

/** Bytes before the first frame, and before each frame's picture. */
export const FILE_HEAD = 12;
const FRAME_HEAD = 16;

export interface Spot { left: number; top: number }

export function readFrames(
  bytes: Uint8Array,
  from: number,
  onFrame: (index: number, data: Uint8Array, spot: Spot) => void,
): number {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = from;
  while (at + FRAME_HEAD <= bytes.byteLength) {
    const size = view.getUint32(at + 4, true);
    if (at + FRAME_HEAD + size > bytes.byteLength) break;
    onFrame(
      view.getUint32(at, true),
      bytes.slice(at + FRAME_HEAD, at + FRAME_HEAD + size),
      { left: view.getUint32(at + 8, true), top: view.getUint32(at + 12, true) },
    );
    at += FRAME_HEAD + size;
  }
  return at;
}

/** The nearest number to `target` that `has` accepts, or -1. With `loop`, the last is next to the first. */
export function nearest(target: number, count: number, has: (i: number) => boolean, loop = false): number {
  for (let d = 0; d < count; d++) {
    for (const i of [target - d, target + d]) {
      const at = loop ? (i + count) % count : i;
      if (at >= 0 && at < count && has(at)) return at;
    }
  }
  return -1;
}

async function decode(blob: Blob): Promise<Picture> {
  if (typeof createImageBitmap === 'function') return createImageBitmap(blob);
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export interface FramePack {
  /** Ask for a frame. The closest one ready is drawn now, the exact one when it lands. */
  show(frame: number): void;
  /** Whether a frame has arrived yet. */
  has(frame: number): boolean;
  destroy(): void;
}

export function openFramePack(
  url: string,
  canvas: HTMLCanvasElement,
  onFirstDraw?: () => void,
  /** The film goes all the way round, so the last frame leads back to the first. */
  loop = false,
): FramePack {
  const ctx = canvas.getContext('2d');
  const stop = new AbortController();
  const blobs = new Map<number, Blob>();
  const spots = new Map<number, Spot>();
  const ready = new Map<number, Picture>();
  const busy = new Set<number>();
  let count = 0;
  let target = 0;
  let previous = 0;
  let drawn = -1;
  let gone = false;

  const free = (p: Picture) => { if ('close' in p) p.close(); };

  const draw = () => {
    if (gone || !ctx || !count) return;
    const best = nearest(target, count, (i) => ready.has(i), loop);
    if (best < 0 || best === drawn) return;
    const pic = ready.get(best)!;
    const spot = spots.get(best) ?? { left: 0, top: 0 };
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(pic, spot.left, spot.top);
    if (drawn < 0) onFirstDraw?.();
    drawn = best;
  };

  const fill = () => {
    if (gone || !count) return;
    // The frame wanted, then the ones the visitor is heading towards, then one or
    // two behind in case they turn back.
    let step = target >= previous ? 1 : -1;
    if (loop && Math.abs(target - previous) > count / 2) step = -step;
    const apart = (i: number) => { const d = Math.abs(i - target); return loop ? Math.min(d, count - d) : d; };
    const want = [nearest(target, count, (i) => blobs.has(i), loop)];
    for (let d = 1; d <= 8; d++) want.push(target + d * step);
    want.push(target - step, target - 2 * step);
    for (const wanted of want) {
      const i = loop ? (wanted + count) % count : wanted;
      if (busy.size >= AT_ONCE) return;
      const blob = blobs.get(i);
      if (!blob || ready.has(i) || busy.has(i)) continue;
      busy.add(i);
      decode(blob).then((pic) => {
        busy.delete(i);
        if (gone) { free(pic); return; }
        ready.set(i, pic);
        while (ready.size > KEEP) {
          let far = i;
          for (const k of ready.keys()) if (apart(k) > apart(far)) far = k;
          free(ready.get(far)!);
          ready.delete(far);
          if (far === i) break;
        }
        draw();
        fill();
      }).catch(() => { busy.delete(i); blobs.delete(i); });
    }
  };

  (async () => {
    const res = await fetch(url, { signal: stop.signal });
    if (!res.ok || !res.body) return;
    const reader = res.body.getReader();
    let held: Uint8Array = new Uint8Array(0);
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const next = new Uint8Array(held.byteLength + value.byteLength);
      next.set(held);
      next.set(value, held.byteLength);
      let at = 0;
      if (!count) {
        if (next.byteLength < FILE_HEAD) { held = next; continue; }
        const head = new DataView(next.buffer);
        count = head.getUint32(0, true);
        canvas.width = head.getUint32(4, true);
        canvas.height = head.getUint32(8, true);
        at = FILE_HEAD;
      }
      at = readFrames(next, at, (i, data, spot) => {
        spots.set(i, spot);
        blobs.set(i, new Blob([data as BlobPart], { type: 'image/webp' }));
      });
      held = next.slice(at);
      fill();
    }
  })().catch(() => { /* left the page, or offline: the still picture stays up */ });

  return {
    has: (frame) => blobs.has(frame),
    show(frame) {
      const f = Math.max(0, Math.round(count ? Math.min(frame, count - 1) : frame));
      if (f !== target) { previous = target; target = f; }
      draw();
      fill();
    },
    destroy() {
      gone = true;
      stop.abort();
      ready.forEach(free);
      ready.clear();
      blobs.clear();
    },
  };
}
