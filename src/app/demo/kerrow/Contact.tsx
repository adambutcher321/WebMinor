'use client';

import { useState } from 'react';
import s from './kerrow.module.css';

const WAYS = ['At the workshop', 'By video call'] as const;

/* A concept site for a watchmaker who doesn't exist, so nothing is sent
   anywhere and the page says so once the button is pressed. */
export function ViewingForm() {
  const [way, setWay] = useState<(typeof WAYS)[number]>(WAYS[0]);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p className={s.done} role="status">
        That’s how a booking would feel. Kerrow is a concept by WebMinor, so nothing was sent and no details were kept.
      </p>
    );
  }
  return (
    <form className={s.form} onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
      <fieldset>
        <legend>How would you like to see one?</legend>
        {WAYS.map((w) => (
          <label key={w} className={s.way}>
            <input type="radio" name="way" value={w} checked={way === w} onChange={() => setWay(w)} />
            <span>{w}</span>
          </label>
        ))}
      </fieldset>
      <label>Your name<input name="name" autoComplete="off" required /></label>
      <label>Email<input name="email" type="email" autoComplete="off" required /></label>
      <button type="submit" className={s.solid}>Book a viewing</button>
    </form>
  );
}

export function Letters() {
  const [done, setDone] = useState(false);
  if (done) return <p className={s.lettersDone} role="status">Concept site: nothing was sent.</p>;
  return (
    <form className={s.letters} onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
      <label htmlFor="kerrow-letters">Letters from the bench</label>
      <div>
        <input id="kerrow-letters" type="email" placeholder="Email address" autoComplete="off" required />
        <button type="submit">Sign up</button>
      </div>
    </form>
  );
}
