import { PACKAGE_NAMES, PACKAGE_PRICES, getSupabaseAdmin, type ApiRequest, type ApiResponse } from "../server/pesapal.js";
import { EMAIL_RE, clean, isBot } from "../server/validate.js";

const TRAVELERS = new Set(["Solo", "Couple", "Family"]);

// Package intake form. Validates on the server and saves the client record with the service
// role, so the public can no longer insert into public.clients directly.
// The "request received" and "new enquiry" emails follow from the clients INSERT webhook.
export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const body = req.body ?? {};
  if (isBot(body)) return res.status(200).json({ ok: true });

  const packageId = clean(body.packageId, 32);
  const fullName = clean(body.fullName, 120);
  const email = clean(body.email, 254).toLowerCase();
  const phone = clean(body.phone, 32);
  const travelers = clean(body.travelers, 20);
  const children = Number.parseInt(clean(body.childrenCount, 3), 10);

  if (!PACKAGE_PRICES[packageId]) return res.status(400).json({ error: "Please choose a valid package." });
  if (fullName.length < 2 || !EMAIL_RE.test(email) || phone.replace(/\D/g, "").length < 7) {
    return res.status(400).json({ error: "Please enter your full name, a valid email and a phone number." });
  }

  try {
    const supabase = getSupabaseAdmin();

    // Same person, same package, minutes apart = a retry or double-click, not a new enquiry.
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { data: recent, error: recentError } = await supabase
      .from("clients")
      .select("id")
      .ilike("email", email)
      .eq("package_id", packageId)
      .gte("created_at", tenMinutesAgo)
      .limit(1);
    if (recentError) throw recentError;
    if (recent?.length) return res.status(200).json({ ok: true });

    const { error } = await supabase.from("clients").insert({
      full_name: fullName,
      email,
      phone,
      country_from: clean(body.country, 80) || null,
      travelers: TRAVELERS.has(travelers) ? travelers : null,
      children_count: travelers === "Family" && children > 0 && children < 30 ? children : null,
      purpose: clean(body.purpose, 60) || null,
      lifestyle: clean(body.lifestyle, 60) || null,
      timeline: clean(body.timeline, 60) || null,
      package_id: packageId,
      // Title and price come from the server's own list, never from the browser.
      package_title: PACKAGE_NAMES[packageId],
      package_price: PACKAGE_PRICES[packageId],
    });
    if (error) throw error;

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Intake failed", error);
    return res.status(500).json({ error: "We couldn't save your details. Please try again." });
  }
}
