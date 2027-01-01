'use client';

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next';

/** Visitor counts, with the private pages left out and nothing after the ? kept on the sign-up ones. */
export function cleanEvent(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url);
  if (/^\/(admin|pay|start\/(payments|done))(\/|$)/.test(url.pathname)) return null;
  if (url.pathname.startsWith('/start')) return { ...event, url: url.origin + url.pathname };
  return event;
}

export default function SiteAnalytics() {
  return <Analytics beforeSend={cleanEvent} />;
}
