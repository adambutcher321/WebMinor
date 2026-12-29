'use client';

import { useRef, type PointerEvent } from 'react';
import { PAD, type Point, signaturePath } from '@/lib/directDebit/signature';
import styles from '../start.module.css';

interface Props {
  strokes: Point[][];
  onChange: (strokes: Point[][]) => void;
  describedBy?: string;
  invalid: boolean;
}

/** Works with a mouse, a finger or a stylus. Anyone who can't draw types their name instead. */
export default function SignaturePad({ strokes, onChange, describedBy, invalid }: Props) {
  const drawing = useRef<number | null>(null);

  const at = (e: PointerEvent<SVGSVGElement>): Point => {
    const box = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * PAD.width, ((e.clientY - box.top) / box.height) * PAD.height];
  };

  return (
    <div className={styles.sign}>
      <svg
        viewBox={`0 0 ${PAD.width} ${PAD.height}`}
        role="img"
        aria-label={strokes.length ? 'Your signature' : 'Signature box, empty'}
        aria-describedby={describedBy}
        data-invalid={invalid || undefined}
        onPointerDown={(e) => {
          if (drawing.current !== null || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drawing.current = e.pointerId;
          onChange([...strokes, [at(e)]]);
        }}
        onPointerMove={(e) => {
          if (drawing.current === e.pointerId) onChange([...strokes.slice(0, -1), [...(strokes.at(-1) ?? []), at(e)]]);
        }}
        onPointerUp={() => (drawing.current = null)}
        onPointerCancel={() => (drawing.current = null)}
      >
        <line x1="30" y1="160" x2={PAD.width - 30} y2="160" />
        <path d={signaturePath(strokes)} />
      </svg>
      <div>
        <button type="button" onClick={() => onChange(strokes.slice(0, -1))} disabled={!strokes.length}>Undo last stroke</button>
        <button type="button" onClick={() => onChange([])} disabled={!strokes.length}>Clear and sign again</button>
      </div>
    </div>
  );
}
