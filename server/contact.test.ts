import { beforeEach, describe, expect, it, vi } from "vitest";

const sendEmail = vi.fn();
vi.mock("./email.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./email")>();
  return { ...actual, sendEmail: (...args: unknown[]) => sendEmail(...args) };
});
vi.mock("./pesapal.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./pesapal")>();
  return { ...actual, getSupabaseAdmin: () => ({}) };
});

import handler from "../api/contact";

const call = async (body: Record<string, unknown>, method = "POST") => {
  let statusCode = 0;
  const res = {
    status(code: number) {
      statusCode = code;
      return res;
    },
    json: (b: unknown) => b,
  };
  await handler({ method, body } as never, res as never);
  return statusCode;
};

const valid = { name: "Ama Mensah", email: "Ama@Example.com", subject: "Relocating", message: "Hello, I would like to know more." };

describe("/api/contact", () => {
  beforeEach(() => {
    process.env.TEAM_NOTIFY_EMAIL = "team@example.com";
    sendEmail.mockReset().mockResolvedValue("sent");
  });

  it("emails the team (reply-to the visitor) and acknowledges the visitor", async () => {
    expect(await call(valid)).toBe(200);
    expect(sendEmail).toHaveBeenCalledTimes(2);
    expect(sendEmail.mock.calls[0][1]).toMatchObject({ to: "team@example.com", replyTo: "ama@example.com", dedupe: false });
    expect(sendEmail.mock.calls[1][1]).toMatchObject({ to: "ama@example.com" });
  });

  it("pretends success for bots that fill the hidden field, and sends nothing", async () => {
    expect(await call({ ...valid, website: "http://spam.example" })).toBe(200);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("rejects incomplete or invalid messages", async () => {
    expect(await call({ ...valid, email: "not-an-email" })).toBe(400);
    expect(await call({ ...valid, message: "hi" })).toBe(400);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("tells the visitor when the message could not be delivered", async () => {
    sendEmail.mockResolvedValue("failed");
    expect(await call(valid)).toBe(502);
  });

  it("only accepts POST", async () => {
    expect(await call(valid, "GET")).toBe(405);
  });
});
