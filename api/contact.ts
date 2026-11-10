import { getSupabaseAdmin, type ApiRequest, type ApiResponse } from "../server/pesapal.js";
import { contactMessageTeam, contactReceivedVisitor, sendEmail, teamInbox } from "../server/email.js";
import { EMAIL_RE, clean, isBot } from "../server/validate.js";

// Contact form. Emails the team (reply-to = the visitor) and acknowledges the visitor.
// Every message is also stored in public.notifications, so nothing is lost even if
// email isn't configured yet (it shows as "Skipped" in Admin → Notifications).
export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const body = req.body ?? {};
  // Bots get a normal-looking success so they don't adapt.
  if (isBot(body)) return res.status(200).json({ ok: true });

  const message = {
    name: clean(body.name, 120),
    email: clean(body.email, 254).toLowerCase(),
    subject: clean(body.subject, 150),
    message: clean(body.message, 4000),
  };
  if (message.name.length < 2 || !EMAIL_RE.test(message.email) || !message.subject || message.message.length < 10) {
    return res.status(400).json({ error: "Please fill in your name, a valid email, a subject and a message." });
  }

  try {
    const supabase = getSupabaseAdmin();
    const toTeam = await sendEmail(supabase, {
      to: teamInbox(),
      content: contactMessageTeam(message),
      replyTo: message.email,
      dedupe: false,
    });
    if (toTeam === "failed") {
      return res.status(502).json({ error: "We couldn't send your message. Please try WhatsApp or email us directly." });
    }
    // The acknowledgement is a courtesy; don't fail the request over it.
    await sendEmail(supabase, { to: message.email, content: contactReceivedVisitor(message), dedupe: false }).catch(
      (e) => console.error("Contact acknowledgement failed", e),
    );
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Contact form failed", error);
    return res.status(500).json({ error: "We couldn't send your message. Please try WhatsApp or email us directly." });
  }
}
