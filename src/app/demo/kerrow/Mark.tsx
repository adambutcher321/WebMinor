import s from './kerrow.module.css';

const LIT = [
  'M-40 -44L-29 -55V55L-40 44Z',
  'M-12 0L24 -44L35 -55V-42L1 0Z',
];
const SIDE = [
  'M-29 -55L-18 -44V44L-29 55Z',
  'M1 0H16L46 36V44L35 55V42Z',
];
const SHADE = [
  'M1 0L35 -42V-55L46 -44V-36L16 0Z',
  'M-12 0H1L35 42V55L24 44Z',
];

/** The Kerrow K: cut metal lit from the top left, faceted like the hands and markers on the dial. */
export function Mark() {
  return (
    <svg className={s.mark} viewBox="-40 -55 86 110" aria-hidden="true">
      <defs>
        <linearGradient id="kerrow-lit" x2="0" y2="1"><stop stopColor="#fbe8c4" /><stop offset="1" stopColor="#ddb173" /></linearGradient>
        <linearGradient id="kerrow-side" x2="0" y2="1"><stop stopColor="#cf9f60" /><stop offset="1" stopColor="#a87538" /></linearGradient>
        <linearGradient id="kerrow-shade" x2="0" y2="1"><stop stopColor="#8e5f2b" /><stop offset="1" stopColor="#5f3b17" /></linearGradient>
      </defs>
      {SIDE.map((d) => <path key={d} d={d} fill="url(#kerrow-side)" />)}
      {SHADE.map((d) => <path key={d} d={d} fill="url(#kerrow-shade)" />)}
      {LIT.map((d) => <path key={d} d={d} fill="url(#kerrow-lit)" />)}
    </svg>
  );
}
