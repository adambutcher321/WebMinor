import Nav from './Nav';
import HeroFilm from './HeroFilm';
import Collection from './Collection';
import { Booking, Letters } from './Contact';
import LiveWatch from './LiveWatch';
import { Mark } from './Mark';
import Movement from './Movement';
import { Rise } from './Rise';
import s from './kerrow.module.css';

export default function KerrowPage() {
  return (
    <div className={s.page} data-kerrow>
      <Movement />
      <Nav />
      <main>
        <HeroFilm />

        <section className={s.tamar} id="tamar">
          <figure className={s.front} data-reveal>
            <LiveWatch metal="rose" alt="The Tamar from the front, showing its three counters and open movement, and keeping the time where you are" />
            <figcaption className={s.across}><span>41 mm</span></figcaption>
          </figure>
          <div className={s.sheet}>
            <Rise>The Tamar</Rise>
            <p>Named after a river that never runs the same way twice. Balance wheel at twelve, three counters below it, and no dial in the way. This one is keeping your time.</p>
            <dl data-reveal>
              <div><dt>Movement</dt><dd>Wound by hand, eight wheels under four bridges</dd></div>
              <div><dt>Runs for</dt><dd>60 hours on a full wind</dd></div>
              <div><dt>Counters</dt><dd>Seconds, 30 minutes and 12 hours</dd></div>
              <div><dt>Crystal</dt><dd>Domed sapphire, front and back</dd></div>
            </dl>
          </div>
        </section>

        <section className={s.collection} id="collection">
          <div className={s.lead}>
            <Rise>One movement, three metals.</Rise>
            <p>Take hold of a watch and turn it. The other two follow.</p>
          </div>
          <Collection />
        </section>

        <section className={s.atelier} id="atelier" data-lamp data-drift>
          <div className={s.shot}>
            <img src="/demo/kerrow/macro.webp" alt="Close view into the Tamar’s movement: counters, bridges, rubies and the blue balance spring" width={2880} height={1620} loading="lazy" />
            <span className={s.lamp} aria-hidden="true" />
          </div>
          <div className={s.words}>
            <Rise>One bench, one pair of hands.</Rise>
            <p>Each Tamar is put together by the same person from the first screw to the last. It is assembled, run for a month, taken apart, cleaned and assembled again. Only then does the case close.</p>
            <p>If it ever needs attention, it goes back to the bench it came from.</p>
            <a href="#contact" className={s.ghost} data-press><span>Book a viewing</span></a>
          </div>
        </section>

        <section className={s.contact} id="contact">
          <Booking />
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
