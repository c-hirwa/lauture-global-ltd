// Cal.com webhook helpers: signature check and mapping an event to a bookings row.
import { createHmac, timingSafeEqual } from "node:crypto";
import { PACKAGE_NAMES } from "./pesapal.js";

/** Cal.com signs the raw request body with HMAC-SHA256 (hex) in the `x-cal-signature-256` header. */
export function verifyCalSignature(rawBody: string, signature: string | undefined, secret: string) {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(signature.trim().toLowerCase());
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Returns the request body exactly as sent. Falls back to re-serialising the parsed body,
 * which matches Cal.com's compact JSON, when the platform has already consumed the stream.
 */
export async function readRawBody(req: unknown): Promise<string> {
  const r = req as {
    rawBody?: unknown;
    body?: unknown;
    readable?: boolean;
    [Symbol.asyncIterator]?: () => AsyncIterator<Buffer | string>;
  };
  if (typeof r.rawBody === "string") return r.rawBody;
  if (Buffer.isBuffer(r.rawBody)) return r.rawBody.toString("utf8");
  if (r.readable && typeof r[Symbol.asyncIterator] === "function") {
    const chunks: Buffer[] = [];
    for await (const chunk of r as AsyncIterable<Buffer | string>) {
      chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    }
    if (chunks.length) return Buffer.concat(chunks).toString("utf8");
  }
  return typeof r.body === "string" ? r.body : JSON.stringify(r.body ?? {});
}

// Cal.com event-type slugs on cal.com/lauture-global → our package ids (see CAL_LINKS in CalBooking.tsx).
const EVENT_PACKAGES: Record<string, string> = {
  "basic-guidance-consultation": "basic",
  "comprehensive-strategy-session": "comprehensive",
  "full-service-coaching-call": "premium",
};

export type CalEvent = {
  triggerEvent?: string;
  payload?: {
    uid?: string;
    rescheduleUid?: string;
    type?: string;
    title?: string;
    startTime?: string;
    endTime?: string;
    status?: string;
    attendees?: { name?: string; email?: string }[];
  };
};

export type BookingAction = "upsert" | "reschedule" | "cancel" | "ignore";

export type BookingRow = {
  booking_uid: string;
  event_type: string | null;
  package_id: string | null;
  package_title: string | null;
  attendee_name: string | null;
  attendee_email: string | null;
  start_time: string | null;
  end_time: string | null;
  status: string;
  raw: unknown;
};

const ACTIONS: Record<string, BookingAction> = {
  BOOKING_CREATED: "upsert",
  BOOKING_REQUESTED: "upsert",
  BOOKING_RESCHEDULED: "reschedule",
  BOOKING_CANCELLED: "cancel",
  BOOKING_REJECTED: "cancel",
};

export function bookingFromCalEvent(event: CalEvent): { action: BookingAction; row?: BookingRow; previousUid?: string } {
  const action = ACTIONS[event.triggerEvent ?? ""] ?? "ignore";
  const p = event.payload;
  if (action === "ignore" || !p?.uid) return { action: "ignore" };

  const packageId = EVENT_PACKAGES[p.type ?? ""] ?? null;
  const attendee = p.attendees?.[0] ?? {};
  const status =
    action === "cancel" ? "cancelled" : event.triggerEvent === "BOOKING_REQUESTED" || /pending/i.test(p.status ?? "") ? "pending" : "confirmed";

  return {
    action,
    previousUid: p.rescheduleUid || undefined,
    row: {
      booking_uid: p.uid,
      event_type: p.type ?? null,
      package_id: packageId,
      package_title: packageId ? PACKAGE_NAMES[packageId] : (p.title ?? null),
      attendee_name: attendee.name ?? null,
      attendee_email: attendee.email?.toLowerCase() ?? null,
      start_time: p.startTime ?? null,
      end_time: p.endTime ?? null,
      status,
      raw: event,
    },
  };
}
