import Nav from './Nav';
import HeroFilm from './HeroFilm';
import Turntable from './Turntable';
import { Letters, ViewingForm } from './Contact';
import { TAMAR_BOX, TAMAR_PATH } from './tamar-outline';
import { Mark } from './Mark';
import s from './kerrow.module.css';

const WATCHES = [
  { id: 'turn-rose', name: 'Tamar Rose', made: 'Rose gold, brown alligator', price: '£24,800' },
  { id: 'turn-steel', name: 'Tamar Steel', made: 'Polished steel, midnight alligator', price: '£14,200' },
  { id: 'turn-noir', name: 'Tamar Noir', made: 'Black steel, rose gold hands', price: '£16,900' },
];

export default function KerrowPage() {
  return (
    <div className={s.page}>
      <Nav />
      <main>
        <HeroFilm />

        <section className={s.signature} id="signature">
          <svg className={s.outline} viewBox={TAMAR_BOX} aria-hidden="true"><path d={TAMAR_PATH} vectorEffect="non-scaling-stroke" /></svg>
          <img className={s.front} src="/demo/kerrow/front.webp" alt="The Tamar from the front, showing its three counters and open movement" width={1099} height={1829} loading="lazy" />
          <div className={s.sigCopy}>
            <h2>The Tamar</h2>
            <p>Named after a river that never runs the same way twice. Balance wheel at twelve, three counters below it, and no dial in the way.</p>
            <a href="#collection" className={s.line}>View the collection</a>
          </div>
          <dl className={s.stats}>
            <div><dt>Case</dt><dd>41 mm</dd></div>
            <div><dt>Bridges</dt><dd>4</dd></div>
            <div><dt>Counters</dt><dd>3</dd></div>
          </dl>
        </section>

        <section className={s.collection} id="collection">
          <h2>One movement, three metals.</h2>
          <ul>
            {WATCHES.map((w) => (
              <li key={w.id}>
                <Turntable id={w.id} label={w.name} still={`/demo/kerrow/${w.id}.webp`} />
                <h3>{w.name}</h3>
                <p>{w.made}</p>
                <p className={s.price}>{w.price}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.atelier} id="atelier">
          <div>
            <h2>One bench, one pair of hands.</h2>
            <p>Each Tamar is put together by the same person from the first screw to the last. It is assembled, run for a month, taken apart, cleaned and assembled again. Only then does the case close.</p>
            <p>If it ever needs attention, it goes back to the bench it came from.</p>
            <a href="#contact" className={s.line}>Come and see the bench</a>
          </div>
          <img src="/demo/kerrow/macro.webp" alt="Close view into the Tamar’s movement: counters, bridges, rubies and the blue balance spring" width={1440} height={1080} loading="lazy" />
        </section>

        <section className={s.contact} id="contact">
          <h2>Hold one before you decide.</h2>
          <p>Viewings last an hour. You can wind it, wear it, and watch one being taken apart.</p>
          <ViewingForm />
        </section>
      </main>
      <footer className={s.footer}>
        <p className={s.logo}><Mark /><span>Kerrow</span></p>
        <p className={s.note}>Kerrow is an invented brand. This is a concept site, designed and built by WebMinor, and the watch was modelled and filmed entirely on a computer.</p>
        <Letters />
      </footer>
    </div>
  );
}
