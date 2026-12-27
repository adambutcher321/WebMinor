import s from './kerrow.module.css';

/** The Kerrow K: a double bar, like the marker at twelve, and two single bars for its arms. */
export function Mark() {
  return (
    <svg className={s.mark} viewBox="14 8 80 84" aria-hidden="true">
      <path fill="currentColor" d="M14 8h11v84H14zM31 8h11v84H31zM48 48.5V44.6L79.6 8H94L59 48.5zM48 51.5H59L94 92H79.6L48 55.4z" />
    </svg>
  );
}
