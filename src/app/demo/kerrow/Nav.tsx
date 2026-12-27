'use client';

import { useEffect, useState } from 'react';
import { Mark } from './Mark';
import s from './kerrow.module.css';

const TABS = [
  { id: 'calibre', label: 'Calibre' },
  { id: 'collection', label: 'Collection' },
  { id: 'atelier', label: 'Atelier' },
  { id: 'contact', label: 'Contact' },
];

export default function Nav() {
  const [here, setHere] = useState('calibre');
  const [past, setPast] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const read = () => {
      const line = window.innerHeight * 0.45;
      let now = TABS[0].id;
      for (const t of TABS) {
        const el = document.getElementById(t.id);
        if (el && el.getBoundingClientRect().top <= line) now = t.id;
      }
      setHere(now);
      const film = document.getElementById('calibre');
      setPast(!!film && film.getBoundingClientRect().bottom < window.innerHeight * 0.98);
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  return (
    <header className={s.nav} data-open={open} data-past={past}>
      <a className={s.logo} href="#calibre" onClick={() => setOpen(false)}><Mark /><span>Kerrow</span></a>
      <button type="button" className={s.menu} aria-expanded={open} aria-controls="kerrow-tabs" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="kerrow-tabs" className={s.tabs} aria-label="Main">
        {TABS.map((t, i) => (
          <a key={t.id} href={`#${t.id}`} aria-current={here === t.id ? 'true' : undefined} onClick={() => setOpen(false)}>
            <span>0{i + 1}</span>{t.label}
          </a>
        ))}
      </nav>
      <a className={s.navCta} href="#contact">Book a viewing</a>
    </header>
  );
}
