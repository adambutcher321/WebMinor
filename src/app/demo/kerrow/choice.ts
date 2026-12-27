import { useSyncExternalStore } from 'react';

/** The three metals. The booking form opens on whichever one was looked at last. */
export const METALS = [
  { id: 'rose', name: 'Tamar Rose', short: 'Rose', made: 'Rose gold, brown alligator', price: '£24,800' },
  { id: 'steel', name: 'Tamar Steel', short: 'Steel', made: 'Polished steel, midnight alligator', price: '£14,200' },
  { id: 'noir', name: 'Tamar Noir', short: 'Noir', made: 'Black steel, rose gold hands', price: '£16,900' },
] as const;
export type Metal = (typeof METALS)[number]['id'];

let chosen: Metal = 'rose';
const watchers = new Set<() => void>();

export function chooseMetal(id: Metal) {
  chosen = id;
  watchers.forEach((w) => w());
}

export function useMetal(): Metal {
  return useSyncExternalStore(
    (w) => { watchers.add(w); return () => { watchers.delete(w); }; },
    () => chosen,
    () => 'rose',
  );
}
