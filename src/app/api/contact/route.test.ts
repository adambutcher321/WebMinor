// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { sendEnquiry, sendConfirmation } = vi.hoisted(() => ({ sendEnquiry: vi.fn(), sendConfirmation: vi.fn() }));
vi.mock("@/lib/email/sendEnquiry", () => ({ sendEnquiry }));
vi.mock("@/lib/email/sendConfirmation", () => ({ sendConfirmation }));
import { POST } from "./route";

let visitor = 0;
const send = (body: object) =>
  POST(new NextRequest("http://localhost/api/contact", {
    method: "POST",
    headers: { "x-forwarded-for": `10.0.0.${++visitor}` },
    body: JSON.stringify({ name: "Sam", business: "Café", ...body }),
  }));

beforeEach(() => {
  sendEnquiry.mockReset().mockResolvedValue(true);
  sendConfirmation.mockReset().mockResolvedValue(true);
});

describe("POST /api/contact", () => {
  it("takes a phone number on its own, and emails nobody but the inbox", async () => {
    const res = await send({ phone: "07700 900123" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true, confirmed: false });
    expect(sendConfirmation).not.toHaveBeenCalled();
  });

  it("takes an email on its own, and confirms to it", async () => {
    const res = await send({ email: "sam@example.com" });
    expect(await res.json()).toEqual({ success: true, confirmed: true });
    expect(sendEnquiry.mock.calls[0][0].replyTo).toBe("sam@example.com");
  });

  it("refuses an enquiry nobody could answer", async () => {
    expect((await send({})).status).toBe(400);
    expect((await send({ email: "not-an-email", phone: "07700 900123" })).status).toBe(400);
    expect(sendEnquiry).not.toHaveBeenCalled();
  });

  it("still succeeds when only the confirmation fails", async () => {
    sendConfirmation.mockResolvedValue(false);
    const res = await send({ email: "fail@example.com" });
    expect(res.status).toBe(200);
    expect((await res.json()).confirmed).toBe(false);
  });

  it("never confirms an enquiry that did not reach the inbox", async () => {
    sendEnquiry.mockResolvedValue(false);
    expect((await send({ email: "lost@example.com" })).status).toBe(502);
    expect(sendConfirmation).not.toHaveBeenCalled();
  });

  it("confirms to one address at most twice a day", async () => {
    for (let i = 0; i < 4; i++) await send({ email: "Same@example.com" });
    expect(sendEnquiry).toHaveBeenCalledTimes(4);
    expect(sendConfirmation).toHaveBeenCalledTimes(2);
  });
});
