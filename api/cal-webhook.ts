import { firstParam, getSupabaseAdmin, type ApiRequest, type ApiResponse } from "../server/pesapal.js";
import { bookingFromCalEvent, readRawBody, verifyCalSignature, type CalEvent } from "../server/cal.js";

/**
 * Cal.com webhook receiver: the single source of truth for public.bookings.
 * Set it up in Cal.com → Settings → Developer → Webhooks:
 *   URL      https://www.lautureglobal.com/api/cal-webhook
 *   Secret   same value as CAL_WEBHOOK_SECRET in Vercel
 *   Events   Booking created, rescheduled, cancelled (and requested/rejected if you use approvals)
 */
export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const secret = process.env.CAL_WEBHOOK_SECRET;
  if (!secret) {
    console.error("CAL_WEBHOOK_SECRET is not configured");
    return res.status(500).json({ error: "Not configured" });
  }

  const raw = await readRawBody(req);
  if (!verifyCalSignature(raw, firstParam(req.headers?.["x-cal-signature-256"]), secret)) {
    return res.status(401).json({ error: "Invalid signature" });
  }

  let event: CalEvent;
  try {
    event = JSON.parse(raw) as CalEvent;
  } catch {
    return res.status(400).json({ error: "Invalid JSON" });
  }

  const { action, row, previousUid } = bookingFromCalEvent(event);
  if (action === "ignore" || !row) return res.status(200).json({ ignored: true });

  try {
    const supabase = getSupabaseAdmin();
    const upsert = async () => {
      const { error } = await supabase.from("bookings").upsert(row, { onConflict: "booking_uid" });
      if (error) throw error;
    };

    if (action === "cancel") {
      const { data, error } = await supabase
        .from("bookings")
        .update({ status: "cancelled" })
        .eq("booking_uid", row.booking_uid)
        .select("id");
      if (error) throw error;
      if (!data?.length) await upsert();
    } else if (action === "reschedule" && previousUid && previousUid !== row.booking_uid) {
      // A reschedule gets a new uid; move the existing row to it so the client sees one booking.
      const { data, error } = await supabase.from("bookings").update(row).eq("booking_uid", previousUid).select("id");
      if (error) throw error;
      if (!data?.length) await upsert();
    } else {
      await upsert();
    }

    return res.status(200).json({ ok: true, action });
  } catch (error) {
    console.error("Cal webhook failed", { trigger: event.triggerEvent, error });
    // 500 makes Cal.com retry.
    return res.status(500).json({ error: "Could not record booking" });
  }
}
