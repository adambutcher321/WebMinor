import Nav from './Nav';
import HeroFilm from './HeroFilm';
import Collection from './Collection';
import { Letters, ViewingForm } from './Contact';
import { Mark } from './Mark';
import s from './kerrow.module.css';

export default function KerrowPage() {
  return (
    <div className={s.page}>
      <Nav />
      <main>
        <HeroFilm />

        <section className={s.tamar} id="tamar">
          <figure className={s.front}>
            <img src="/demo/kerrow/front.webp" alt="The Tamar from the front, showing its three counters and open movement" width={1099} height={1829} loading="lazy" />
            <figcaption className={s.across}><span>41 mm</span></figcaption>
          </figure>
          <div className={s.sheet}>
            <h2>The Tamar</h2>
            <p>Named after a river that never runs the same way twice. Balance wheel at twelve, three counters below it, and no dial in the way.</p>
            <dl>
              <div><dt>Movement</dt><dd>Wound by hand, eight wheels under four bridges</dd></div>
              <div><dt>Runs for</dt><dd>60 hours on a full wind</dd></div>
              <div><dt>Counters</dt><dd>Seconds, 30 minutes and 12 hours</dd></div>
              <div><dt>Crystal</dt><dd>Domed sapphire, front and back</dd></div>
            </dl>
          </div>
        </section>

        <section className={s.collection} id="collection">
          <div className={s.lead}>
            <h2>One movement, three metals.</h2>
            <p>Take hold of a watch and turn it. The other two follow.</p>
          </div>
          <Collection />
        </section>

        <section className={s.atelier} id="atelier">
          <img src="/demo/kerrow/macro.webp" alt="Close view into the Tamar’s movement: counters, bridges, rubies and the blue balance spring" width={2880} height={1620} loading="lazy" />
          <div>
            <h2>One bench, one pair of hands.</h2>
            <p>Each Tamar is put together by the same person from the first screw to the last. It is assembled, run for a month, taken apart, cleaned and assembled again. Only then does the case close.</p>
            <p>If it ever needs attention, it goes back to the bench it came from.</p>
            <a href="#contact" className={s.line}>Book a viewing</a>
          </div>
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
