/* A drawn signature, small enough to keep in Stripe beside the agreement it
   signs. Points sit on a 600 x 200 grid, four base-36 characters each, strokes
   split by dots. It signs the monthly plan terms. It is not the Direct Debit
   authorisation, which is given on Stripe's page. */

export const PAD = { width: 600, height: 200 };
/** Three Stripe metadata values of 500 characters. */
export const MAX_LENGTH = 1500;

export type Point = [number, number];

const b36 = (n: number, max: number) => Math.min(max, Math.max(0, Math.round(n))).toString(36).padStart(2, '0');

/** Ramer-Douglas-Peucker: drops points that hardly change the line. */
function simplify(points: Point[], slack: number): Point[] {
  if (points.length < 3) return points;
  const [[ax, ay], [bx, by]] = [points[0], points[points.length - 1]];
  const length = Math.hypot(bx - ax, by - ay);
  let far = 0;
  let at = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const d = length ? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length : Math.hypot(x - ax, y - ay);
    if (d > far) [far, at] = [d, i];
  }
  if (far <= slack) return [points[0], points[points.length - 1]];
  return [...simplify(points.slice(0, at + 1), slack).slice(0, -1), ...simplify(points.slice(at), slack)];
}

export function encodeSignature(strokes: Point[][]): string {
  const drawn = strokes.filter((s) => s.length > 0);
  for (let slack = 0.8; slack < 40; slack *= 1.5) {
    const text = drawn
      .map((s) => simplify(s, slack).map(([x, y]) => b36(x, PAD.width) + b36(y, PAD.height)).join(''))
      .join('.');
    if (text.length <= MAX_LENGTH) return text;
  }
  return '';
}

/** Strokes, or null if the text isn't a signature this file could have written. */
export function decodeSignature(text: string): Point[][] | null {
  if (!text || text.length > MAX_LENGTH || !/^(?:[0-9a-z]{4})+(?:\.(?:[0-9a-z]{4})+)*$/.test(text)) return null;
  const strokes = text.split('.').map((s) =>
    (s.match(/.{4}/g) ?? []).map((p): Point => [parseInt(p.slice(0, 2), 36), parseInt(p.slice(2), 36)]),
  );
  return strokes.flat().every(([x, y]) => x <= PAD.width && y <= PAD.height) ? strokes : null;
}

/** Enough ink to be a signature and not a stray tap. */
export const isSigned = (strokes: Point[][]) =>
  strokes.reduce((sum, s) => sum + s.slice(1).reduce((n, [x, y], i) => n + Math.hypot(x - s[i][0], y - s[i][1]), 0), 0) > 80;

/** A smooth SVG path through the points. */
export function signaturePath(strokes: Point[][]): string {
  return strokes
    .map((s) => {
      const [[x0, y0]] = s;
      if (s.length === 1) return `M${x0} ${y0}l0.1 0`;
      let d = `M${x0} ${y0}`;
      for (let i = 1; i < s.length - 1; i++) {
        const [[x, y], [nx, ny]] = [s[i], s[i + 1]];
        d += `Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
      }
      const [x, y] = s[s.length - 1];
      return `${d}L${x} ${y}`;
    })
    .join('');
}
