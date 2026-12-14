import { NextRequest, NextResponse } from "next/server";
import { CONTACT } from "@/lib/site";

/**
 * Lead capture endpoint.
 *
 * IMPORTANT: this route must never report success unless the lead has
 * actually been delivered somewhere a human will see it. The previous
 * implementation logged to the server console and returned `{ success: true }`,
 * which meant every enquiry was silently discarded while the visitor was told
 * it had been received.
 *
 * Delivery uses Resend over plain fetch, so there is no extra dependency.
 * Configure with environment variables:
 *
 *   RESEND_API_KEY        required — https://resend.com/api-keys
 *   LEAD_NOTIFICATION_TO  optional — defaults to the site contact address
 *   LEAD_NOTIFICATION_FROM optional — must be a domain verified in Resend
 *
 * When RESEND_API_KEY is absent the route returns 503. The lead form treats a
 * non-OK response as an error and shows the visitor the phone number and email
 * address instead, so an unconfigured site still gives people a way through —
 * it just stops pretending the message was sent.
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";

interface LeadPayload {
  name: string;
  phone: string;
  email: string;
  website?: string;
  trade: string;
  town: string;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/** Deliberately permissive: enough to catch typos, not to police addresses. */
function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { name, phone, email, website, trade, town } = (body ?? {}) as Record<
    string,
    unknown
  >;

  if (
    !isNonEmptyString(name) ||
    !isNonEmptyString(phone) ||
    !isNonEmptyString(email) ||
    !isNonEmptyString(trade) ||
    !isNonEmptyString(town)
  ) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  if (!looksLikeEmail(email)) {
    return NextResponse.json(
      { error: "Please check the email address" },
      { status: 400 }
    );
  }

  const lead: LeadPayload = {
    name: name.trim(),
    phone: phone.trim(),
    email: email.trim(),
    website: isNonEmptyString(website) ? website.trim() : undefined,
    trade: trade.trim(),
    town: town.trim(),
  };

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_NOTIFICATION_TO ?? CONTACT.email;
  const from = process.env.LEAD_NOTIFICATION_FROM;

  if (!apiKey || !from) {
    // Not configured. Fail loudly in the server log, but do NOT tell the
    // visitor their enquiry was received — the form will show them the
    // phone number instead.
    console.error(
      "[contact] Lead NOT delivered: RESEND_API_KEY and/or LEAD_NOTIFICATION_FROM are not set. " +
        "The enquiry form is live but has no delivery route configured."
    );
    return NextResponse.json(
      { error: "Enquiry delivery is not configured" },
      { status: 503 }
    );
  }

  const rows: [string, string][] = [
    ["Name", lead.name],
    ["Phone", lead.phone],
    ["Email", lead.email],
    ["Website", lead.website ?? "Not provided"],
    ["Trade", lead.trade],
    ["Town", lead.town],
  ];

  const text = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
  const html = `<h2>New website review request</h2><table cellpadding="6">${rows
    .map(
      ([label, value]) =>
        `<tr><td><strong>${escapeHtml(label)}</strong></td><td>${escapeHtml(
          value
        )}</td></tr>`
    )
    .join("")}</table>`;

  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: lead.email,
        subject: `New lead — ${lead.name} (${lead.trade} in ${lead.town})`,
        text,
        html,
      }),
    });

    if (!res.ok) {
      // Log the provider's status, never the lead's personal details.
      console.error(
        `[contact] Resend rejected the message with status ${res.status}.`
      );
      return NextResponse.json(
        { error: "Could not send enquiry" },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error(
      "[contact] Network error sending lead:",
      error instanceof Error ? error.message : "unknown error"
    );
    return NextResponse.json(
      { error: "Could not send enquiry" },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true });
}
