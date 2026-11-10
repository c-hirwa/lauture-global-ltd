import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

type Call = { op: string; args: unknown[] };
const calls: Call[] = [];
let updateMatches = 1;

vi.mock("./pesapal.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./pesapal")>();
  const from = () => {
    const q = {
      upsert: async (...args: unknown[]) => {
        calls.push({ op: "upsert", args });
        return { error: null };
      },
      update: (...args: unknown[]) => {
        calls.push({ op: "update", args });
        return q;
      },
      eq: (...args: unknown[]) => {
        calls.push({ op: "eq", args });
        return q;
      },
      select: async () => ({ data: updateMatches ? [{ id: "b-1" }] : [], error: null }),
    };
    return q;
  };
  return { ...actual, getSupabaseAdmin: () => ({ from }) };
});

import handler from "../api/cal-webhook";
import { bookingFromCalEvent, verifyCalSignature } from "./cal";

const SECRET = "cal-secret";
const sign = (raw: string) => createHmac("sha256", SECRET).update(raw).digest("hex");

const event = (triggerEvent: string, extra: Record<string, unknown> = {}) => ({
  triggerEvent,
  payload: {
    uid: "uid-1",
    type: "comprehensive-strategy-session",
    title: "Strategy session",
    startTime: "2026-12-01T09:00:00Z",
    endTime: "2026-12-01T10:30:00Z",
    status: "ACCEPTED",
    attendees: [{ name: "Ama Mensah", email: "Ama@Example.com" }],
    ...extra,
  },
});

const call = async (body: unknown, signature?: string) => {
  const raw = JSON.stringify(body);
  let statusCode = 0;
  const res = {
    status(code: number) {
      statusCode = code;
      return res;
    },
    json: (b: unknown) => b,
  };
  await handler(
    { method: "POST", headers: { "x-cal-signature-256": signature ?? sign(raw) }, body } as never,
    res as never,
  );
  return statusCode;
};

describe("Cal.com webhook", () => {
  beforeEach(() => {
    process.env.CAL_WEBHOOK_SECRET = SECRET;
    calls.length = 0;
    updateMatches = 1;
  });

  it("verifies signatures", () => {
    expect(verifyCalSignature("{}", sign("{}"), SECRET)).toBe(true);
    expect(verifyCalSignature("{}", sign("{ }"), SECRET)).toBe(false);
    expect(verifyCalSignature("{}", undefined, SECRET)).toBe(false);
  });

  it("rejects a wrong signature and writes nothing", async () => {
    expect(await call(event("BOOKING_CREATED"), "deadbeef")).toBe(401);
    expect(calls).toHaveLength(0);
  });

  it("maps a new booking to a row with the right package and lower-cased email", () => {
    const { action, row } = bookingFromCalEvent(event("BOOKING_CREATED"));
    expect(action).toBe("upsert");
    expect(row).toMatchObject({
      booking_uid: "uid-1",
      package_id: "comprehensive",
      attendee_email: "ama@example.com",
      status: "confirmed",
    });
  });

  it("upserts new bookings on booking_uid", async () => {
    expect(await call(event("BOOKING_CREATED"))).toBe(200);
    expect(calls[0]).toMatchObject({ op: "upsert" });
    expect(calls[0].args[1]).toEqual({ onConflict: "booking_uid" });
  });

  it("marks cancelled bookings as cancelled", async () => {
    expect(await call(event("BOOKING_CANCELLED"))).toBe(200);
    expect(calls[0]).toMatchObject({ op: "update", args: [{ status: "cancelled" }] });
    expect(calls[1]).toMatchObject({ op: "eq", args: ["booking_uid", "uid-1"] });
  });

  it("moves a rescheduled booking onto its new uid", async () => {
    expect(await call(event("BOOKING_RESCHEDULED", { uid: "uid-2", rescheduleUid: "uid-1" }))).toBe(200);
    expect(calls[0].op).toBe("update");
    expect(calls[1]).toMatchObject({ op: "eq", args: ["booking_uid", "uid-1"] });
    expect(calls.some((c) => c.op === "upsert")).toBe(false);
  });

  it("creates the row if a reschedule arrives for a booking we never saw", async () => {
    updateMatches = 0;
    await call(event("BOOKING_RESCHEDULED", { uid: "uid-2", rescheduleUid: "uid-1" }));
    expect(calls.some((c) => c.op === "upsert")).toBe(true);
  });

  it("ignores events it doesn't handle", async () => {
    expect(await call(event("MEETING_ENDED"))).toBe(200);
    expect(calls).toHaveLength(0);
  });
});
