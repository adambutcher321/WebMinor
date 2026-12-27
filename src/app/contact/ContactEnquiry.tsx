"use client";

import { useId, useState } from "react";
import LeadCaptureForm from "@/components/forms/LeadCaptureForm";
import { HOME_PAGE_OFFER, REPLY_TIME, WEBSITE_REVIEW_OFFER } from "@/data/offers";
import s from "./contact.module.css";

/* Two things people come here for, so the form says which one it is. Buttons
   across the site read "Design my home page" and land here, so that is the one
   it opens on: the heading, the button and the message after sending all match
   what was clicked. */

const CHOICES = [
  {
    key: "design",
    label: "A new website",
    heading: "See your home page first",
    lede: `Tell me what you do and I’ll come back to you ${REPLY_TIME}. I design your home page first and send it as a private link. If it isn’t for you, you’ve paid nothing.`,
    offer: HOME_PAGE_OFFER,
  },
  {
    key: "review",
    label: "Review my current site",
    heading: "Get a free website review",
    lede: `Leave your web address and I’ll look over your site and come back to you ${REPLY_TIME} with what I’d fix first.`,
    offer: WEBSITE_REVIEW_OFFER,
  },
] as const;

export default function ContactEnquiry() {
  const [picked, setPicked] = useState<(typeof CHOICES)[number]["key"]>("design");
  const choice = CHOICES.find((c) => c.key === picked)!;
  const name = useId();

  return (
    <div className="rounded-2xl border border-[#F5F7FA1A] bg-[#151A21] p-6 sm:p-10">
      <fieldset className={s.choices}>
        <legend className="sr-only">What do you need?</legend>
        {CHOICES.map((c) => (
          <label key={c.key} className={s.choice}>
            <input
              type="radio"
              name={name}
              value={c.key}
              checked={picked === c.key}
              onChange={() => setPicked(c.key)}
            />
            <span>{c.label}</span>
          </label>
        ))}
      </fieldset>
      <h2 className={s.section}>{choice.heading}</h2>
      <p className={`${s.body} mt-5 mb-10 max-w-[52ch]`}>{choice.lede}</p>
      <LeadCaptureForm offer={choice.offer} />
    </div>
  );
}
