import s from './kerrow.module.css';

/** A heading whose words come up from behind their own line, one after another, the first time it is seen. */
export function Rise({ children }: { children: string }) {
  return (
    <h2 className={s.rise} data-reveal>
      {children.split(' ').flatMap((word, i) => [
        i ? ' ' : '',
        <span key={i}><span style={{ '--i': i } as React.CSSProperties}>{word}</span></span>,
      ])}
    </h2>
  );
}
