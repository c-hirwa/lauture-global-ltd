import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MapPin, Mail, Phone, Send, CheckCircle2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { CONTACT } from "@/lib/contact";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CalBooking from "@/components/CalBooking";

const emptyForm = { name: "", email: "", subject: "", message: "", website: "" };

const Contact = () => {
  const { toast } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "We couldn't send your message.");
      setSent(true);
      setForm(emptyForm);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Message not sent",
        description:
          err instanceof Error && err.message !== "Failed to fetch"
            ? err.message
            : `Please try again, or reach us on WhatsApp at ${CONTACT.phoneDisplay}.`,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="pt-16">
        <section className="bg-primary py-20">
          <div className="container text-center">
            <p className="text-accent font-semibold text-sm tracking-widest uppercase mb-3">Get In Touch</p>
            <h1 className="font-heading text-4xl md:text-5xl font-bold text-primary-foreground mb-4">Contact Us</h1>
            <p className="text-primary-foreground/70 max-w-2xl mx-auto">
              Ready to start your journey? Reach out and let's make it happen.
            </p>
          </div>
        </section>

        <section className="py-20">
          <div className="container grid md:grid-cols-5 gap-12 max-w-5xl mx-auto">
            {/* Info */}
            <div className="md:col-span-2 space-y-8">
              <div>
                <h3 className="font-heading font-semibold text-lg mb-4">Contact Information</h3>
                <ul className="space-y-4 text-sm">
                  <li className="flex items-start gap-3">
                    <MapPin size={18} className="text-accent mt-0.5 shrink-0" />
                    <span className="text-muted-foreground">KG 17 Avenue, Remera Corner Building, Suite 201, Kigali, Rwanda</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Mail size={18} className="text-accent mt-0.5 shrink-0" />
                    <a href={`mailto:${CONTACT.email}`} className="text-muted-foreground hover:text-accent">{CONTACT.email}</a>
                  </li>
                  <li className="flex items-start gap-3">
                    <Phone size={18} className="text-accent mt-0.5 shrink-0" />
                    <a href={CONTACT.phoneHref} className="text-muted-foreground hover:text-accent">{CONTACT.phoneDisplay}</a>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-heading font-semibold text-lg mb-2">Office Hours</h3>
                <p className="text-muted-foreground text-sm">Mon – Fri: 8:00 AM – 6:00 PM (CAT)</p>
                <p className="text-muted-foreground text-sm">Sat: 9:00 AM – 1:00 PM</p>
              </div>
            </div>

            {/* Form */}
            {sent ? (
              <div className="md:col-span-3 rounded-2xl border border-accent/40 bg-accent/5 p-8 text-center self-start" role="status">
                <CheckCircle2 className="mx-auto text-accent mb-3" size={40} />
                <h3 className="font-heading text-xl font-bold mb-2">Message received</h3>
                <p className="text-muted-foreground text-sm mb-6">
                  Thank you. We'll reply by email within one business day. For anything urgent, message us on WhatsApp.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button variant="gold" asChild>
                    <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
                  </Button>
                  <Button variant="outline" onClick={() => setSent(false)}>Send another message</Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="md:col-span-3 space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="contact-name" className="mb-1.5 block">Your name</Label>
                    <Input id="contact-name" autoComplete="name" minLength={2} maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="contact-email" className="mb-1.5 block">Email address</Label>
                    <Input id="contact-email" type="email" autoComplete="email" maxLength={254} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                  </div>
                </div>
                <div>
                  <Label htmlFor="contact-subject" className="mb-1.5 block">Subject</Label>
                  <Input id="contact-subject" maxLength={150} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
                </div>
                <div>
                  <Label htmlFor="contact-message" className="mb-1.5 block">Your message</Label>
                  <Textarea id="contact-message" rows={6} minLength={10} maxLength={4000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
                </div>
                {/* Honeypot: hidden from people, filled in by bots. */}
                <div className="hidden" aria-hidden="true">
                  <label>
                    Website
                    <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
                  </label>
                </div>
                <Button variant="gold" size="lg" type="submit" disabled={sending}>
                  {sending ? (
                    <>Sending… <Loader2 size={16} className="animate-spin" /></>
                  ) : (
                    <>Send Message <Send size={16} /></>
                  )}
                </Button>
              </form>
            )}
          </div>
        </section>

        <section className="py-20 bg-[hsl(var(--muted))]">
          <div className="container max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-accent font-semibold text-sm tracking-widest uppercase mb-3">
                Book a Free Consultation
              </p>
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
                Start with a Free 30-Minute Discovery Call
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Not sure where to start? Let us walk you through your options — no commitment required.
              </p>
            </div>
            <CalBooking
              calLink="lauture-global/free-30-minute-discovery-call"
              eventType="free-30-minute-discovery-call"
              theme="light"
            />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default Contact;
