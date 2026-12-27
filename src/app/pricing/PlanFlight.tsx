"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { ENQUIRY_PATH } from "@/data/offers";
import { pricingTiers } from "@/data/pricing";
import { between, eased, planStops, viewOf, wholeIsland, type View } from "./plan-stops";
import s from "./plan-flight.module.css";

/* The top of the pricing page. The artwork has always shown four machines, each
   bigger than the last, for four plans: choosing a plan flies the view to its
   machine and counts the price up or down to it. All four prices stay on screen
   throughout, because people come here to compare them.

   The words are real HTML and don't wait for the picture. The camera is written
   straight to the elements, not through React, so a flight never re-renders. */

const stillWanted = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const setup = (fee: number, opens = false) =>
  fee > 0 ? `£${fee} + VAT to set up` : opens ? "No design fee" : "no design fee";

export default function PlanFlight() {
  const [chosen, setChosen] = useState(0);
  const [ready, setReady] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const island = useRef<HTMLImageElement>(null);
  const lights = useRef<HTMLDivElement>(null);
  const price = useRef<HTMLDivElement>(null);
  const cam = useRef({
    view: null as View | null,
    frame: 0,
    figure: pricingTiers[0].monthlyFee,
    plan: 0,
    lean: { x: 0, y: 0, toX: 0, toY: 0, frame: 0 },
  });

  const draw = useCallback(() => {
    const { view: v, lean, figure } = cam.current;
    if (!v || !island.current || !lights.current || !price.current) return;
    const at = `translate(${v.x - lean.x * 16}px, ${v.y - lean.y * 9}px) scale(${v.z})`;
    island.current.style.transform = at;
    lights.current.style.transform = at;
    price.current.style.fontSize = `${v.fs}px`;
    price.current.style.transform = `translate(${v.px - lean.x * 4}px, ${v.py - lean.y * 3}px) translate(-50%, -100%)`;
    price.current.textContent = `£${Math.round(figure)}`;
  }, []);

  const fly = useCallback(
    (plan: number, arriving = false) => {
      const c = cam.current;
      const box = scene.current;
      if (!box) return;
      const [w, h] = [box.clientWidth, box.clientHeight];
      const to = viewOf(planStops[pricingTiers[plan].slug], w, h);
      const from = arriving || !c.view ? wholeIsland(to, w, h) : c.view;
      const [figure, target] = [c.figure, pricingTiers[plan].monthlyFee];
      const length = arriving ? 2000 : 1500;
      const began = performance.now();
      cancelAnimationFrame(c.frame);
      c.plan = plan;
      if (stillWanted()) {
        c.view = to;
        c.figure = target;
        draw();
        return;
      }
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - began) / length));
        c.view = between(from, to, t, w, h, arriving ? 0 : 0.16);
        c.figure = figure + (target - figure) * eased(t);
        draw();
        if (t < 1) c.frame = requestAnimationFrame(step);
      };
      step(began);
    },
    [draw],
  );

  // The first flight waits for the picture, or there would be nothing to see.
  useEffect(() => {
    const img = island.current;
    const box = scene.current;
    if (!img || !box) return;
    const c = cam.current;
    let live = true;
    let settled = false;
    img
      .decode()
      .catch(() => {})
      .then(() => {
        if (!live) return;
        fly(c.plan, true);
        setReady(true);
        settled = true;
      });

    let size = `${box.clientWidth}x${box.clientHeight}`;
    const resize = new ResizeObserver(() => {
      // It also reports once on arrival, which must not cut the first flight short.
      const now = `${box.clientWidth}x${box.clientHeight}`;
      if (!settled || now === size) return;
      size = now;
      cancelAnimationFrame(c.frame);
      c.view = viewOf(planStops[pricingTiers[c.plan].slug], box.clientWidth, box.clientHeight);
      c.figure = pricingTiers[c.plan].monthlyFee;
      draw();
    });
    resize.observe(box);

    const { lean } = c;
    const follow = () => {
      lean.x += (lean.toX - lean.x) * 0.07;
      lean.y += (lean.toY - lean.y) * 0.07;
      draw();
      const left = Math.abs(lean.toX - lean.x) + Math.abs(lean.toY - lean.y);
      lean.frame = left > 0.004 ? requestAnimationFrame(follow) : 0;
    };
    const point = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !settled || window.scrollY > box.clientHeight || stillWanted()) return;
      lean.toX = (e.clientX / box.clientWidth) * 2 - 1;
      lean.toY = (e.clientY / box.clientHeight) * 2 - 1;
      lean.frame ||= requestAnimationFrame(follow);
    };
    window.addEventListener("pointermove", point, { passive: true });
    return () => {
      live = false;
      resize.disconnect();
      window.removeEventListener("pointermove", point);
      cancelAnimationFrame(c.frame);
      cancelAnimationFrame(lean.frame);
      lean.frame = 0;
    };
  }, [draw, fly]);

  const choose = (plan: number) => {
    if (plan === chosen) return;
    setChosen(plan);
    if (ready) fly(plan);
    else cam.current.plan = plan;
  };

  const arrows = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const next = chosen + step;
    if (!step || next < 0 || next >= pricingTiers.length) return;
    e.preventDefault();
    choose(next);
    (e.currentTarget.children[next] as HTMLElement).focus();
  };

  const tier = pricingTiers[chosen];

  return (
    <section className={s.stage} data-ready={ready || undefined} aria-labelledby="pricing-title">
      <div ref={scene} className={s.scene} aria-hidden="true">
        <div className={s.haze} />
        <div ref={price} className={s.price} />
        <picture>
          <source media="(max-width: 900px)" srcSet="/world/pricing-island-m.webp" />
          {/* A plain img: the camera scales it, so the optimiser can't know its size. */}
          <img ref={island} src="/world/pricing-island.webp" alt="" className={s.island} fetchPriority="high" decoding="async" />
        </picture>
        <div ref={lights} className={s.lights}>
          {pricingTiers.map((t, i) => {
            const { x, y, r, warm } = planStops[t.slug].glow;
            return (
              <i
                key={t.slug}
                className={s.glow}
                data-warm={warm}
                data-on={i === chosen || undefined}
                style={{ left: x, top: y, width: r * 2, height: r * 2 }}
              />
            );
          })}
        </div>
        <div className={s.veil} />
      </div>

      <div className={s.words}>
        <h1 id="pricing-title" className={s.title}>
          Simple, transparent pricing
        </h1>
        <div key={tier.slug} className={s.plan} aria-live="polite">
          <h2>{tier.name}</h2>
          <p className={s.cost}>
            £{tier.monthlyFee} a month + VAT, {setup(tier.setupFee)}
          </p>
          <p>{tier.tagline}</p>
          <ul>
            {tier.features.slice(0, 3).map((f) => (
              <li key={f}>
                <Check strokeWidth={2.5} aria-hidden="true" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <div className={s.acts}>
            <Link href={ENQUIRY_PATH} className={s.go}>
              {tier.cta}
            </Link>
            <a href={`#plan-${tier.slug}`} className={s.all}>
              Everything in {tier.name}
            </a>
          </div>
        </div>
      </div>

      <div className={s.deck} role="group" aria-label="Choose a plan" onKeyDown={arrows}>
        {pricingTiers.map((t, i) => (
          <button key={t.slug} type="button" aria-pressed={i === chosen} onClick={() => choose(i)}>
            <span className={s.who}>{t.name}</span>
            <span className={s.much}>£{t.monthlyFee}</span>
            <span className={s.terms}>
              a month + VAT
              <br />
              {setup(t.setupFee, true)}
              {t.badge && <b>{t.badge}</b>}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
