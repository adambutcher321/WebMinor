'use client';

import { useEffect, useRef, useState } from 'react';
import { chooseMetal, METALS, useMetal } from './choice';
import { hourName } from './clock';
import Dust from './Dust';
import LiveWatch from './LiveWatch';
import { Rise } from './Rise';
import s from './kerrow.module.css';

const WAYS = ['At the workshop', 'By video call'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const HOURS = [10, 11, 12, 14, 15, 16];
/** Ten past ten: how the watch sits until it is first seen. */
const POSED = 10 * 60 + 8;

function Choice<T extends string | number>({ title, name, options, value, onPick, label = String }: {
  title: string;
  name: string;
  options: readonly T[];
  value: T;
  onPick: (v: T) => void;
  label?: (v: T) => string;
}) {
  return (
    <fieldset data-name={name}>
      <legend>{title}</legend>
      {options.map((o) => (
        <label key={o} className={s.chip}>
          <input type="radio" name={name} value={o} checked={o === value} onChange={() => onPick(o)} />
          <span>{label(o)}</span>
        </label>
      ))}
    </fieldset>
  );
}

/**
 * Booking a viewing. The watch beside the form is the one being booked, and its
 * hands wind round to the hour that is picked.
 *
 * Kerrow doesn't exist, so nothing is sent anywhere and the page says so once the
 * button is pressed.
 */
export function Booking() {
  const metal = useMetal();
  const watch = METALS.find((m) => m.id === metal)!;
  const [way, setWay] = useState(WAYS[0]);
  const [day, setDay] = useState(DAYS[1]);
  const [hour, setHour] = useState(11);
  const [arrived, setArrived] = useState(false);
  const [done, setDone] = useState(false);
  const stand = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stand.current;
    if (!el) return;
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setArrived(true); seen.disconnect(); }
    }, { threshold: 0.35 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const when = `${day} at ${hourName(hour)}`;
  return (
    <div className={s.studio} data-metal={metal} data-lamp>
      <img className={s.studioSmoke} src="/demo/kerrow/smoke-wide.webp" alt="" loading="lazy" />
      <span className={s.lamp} aria-hidden="true" />
      <Dust />
      <div className={s.booking}>
        <header>
          <Rise>Hold one before you decide.</Rise>
          <p>Viewings last an hour. You can wind it, wear it, and watch one being taken apart.</p>
        </header>
        <div className={s.stand} ref={stand}>
          <LiveWatch
            metal={metal}
            at={arrived ? hour * 60 : POSED}
            every
            alt={`The ${watch.name}, its hands set to ${hourName(hour)}`}
          />
        </div>
        {done ? (
          <div className={s.done} role="status">
            <h3>{when}</h3>
            <p>{watch.name}, {way.toLowerCase()}.</p>
            <p>That’s how a booking would feel. Kerrow is a concept by WebMinor, so nothing was sent and no details were kept.</p>
            <button type="button" className={s.ghost} data-press onClick={() => setDone(false)}><span>Change the booking</span></button>
          </div>
        ) : (
          <form className={s.form} onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
            <fieldset data-name="metal">
              <legend>Which watch?</legend>
              {METALS.map((m) => (
                <label key={m.id} className={s.swatch} data-metal={m.id}>
                  <input type="radio" name="metal" value={m.id} checked={m.id === metal} onChange={() => chooseMetal(m.id)} />
                  <i aria-hidden="true" />
                  <span>{m.short}</span>
                </label>
              ))}
            </fieldset>
            <Choice title="How would you like to see it?" name="way" options={WAYS} value={way} onPick={setWay} />
            <Choice title="Which day?" name="day" options={DAYS} value={day} onPick={setDay} label={(d) => d.slice(0, 3)} />
            <Choice title="What time? The watch will show you." name="hour" options={HOURS} value={hour} onPick={setHour} label={hourName} />
            <label>Your name<input name="name" autoComplete="off" required /></label>
            <label>Email<input name="email" type="email" autoComplete="off" required /></label>
            <button type="submit" className={s.solid} data-press><span>Book {when}</span></button>
          </form>
        )}
      </div>
    </div>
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
        <button type="submit" className={s.sign}>Sign up</button>
      </div>
    </form>
  );
}
