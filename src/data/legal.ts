// Legal page content. DRAFTED BY THE DEVELOPER FROM HOW THE APP WORKS — the business owner
// must review and approve this text (ideally with a lawyer) before relying on it.
// Items that are business decisions are marked "OWNER TO CONFIRM" below.

export type LegalSection = { heading: string; body?: string[]; list?: string[] };
export type LegalDoc = { title: string; intro: string; sections: LegalSection[] };

export const LEGAL_LAST_UPDATED = "10 November 2026";

const COMPANY = "Lauture Global LTD";
const EMAIL = "info@lautureglobal.com";
const ADDRESS = "KG 17 Avenue, Remera Corner Building, Suite 201, Kigali, Rwanda";

export const LEGAL_DOCS: Record<"privacy" | "terms" | "refunds", LegalDoc> = {
  privacy: {
    title: "Privacy Policy",
    intro: `${COMPANY} ("we", "us") helps people explore, relocate to and invest in Rwanda. This policy explains what personal information we collect through lautureglobal.com and our client portal, why we collect it, and the choices you have.`,
    sections: [
      {
        heading: "Information we collect",
        list: [
          "Details you give us in our forms: your name, email address, phone number, country, who is travelling, your purpose, preferred lifestyle and timeline, and the package you choose.",
          "Account details: the email address and password you use for the client portal. Passwords are stored in encrypted (hashed) form and we cannot read them.",
          "Bookings: the date, time and type of consultations you schedule, and the name and email you book with.",
          "Payments: the package, amount, currency, status, payment method type and transaction reference. Payments are processed by Pesapal; we never see or store your card number or Mobile Money PIN.",
          "Documents: files our team shares with you through the client portal.",
          "Messages: what you send us through the contact form, live chat, email or WhatsApp.",
          "Usage information: pages visited and approximate location by country, collected through analytics tools. Google Analytics and our live chat only load if you accept cookies.",
        ],
      },
      {
        heading: "How we use it",
        list: [
          "To respond to your enquiry and deliver the services you request.",
          "To create and run your client portal account.",
          "To schedule consultations and send confirmations and reminders.",
          "To take payments and keep records of them.",
          "To send service emails, such as confirmations and notices that a document is ready. We do not send marketing emails without your consent.",
          "To understand how the website is used and improve it.",
          "To meet our legal and accounting obligations.",
        ],
      },
      {
        heading: "Who we share it with",
        body: [
          "We do not sell your personal information. We share it only with the service providers that run this website for us, and only as far as they need it:",
        ],
        list: [
          "Supabase (database, sign-in and file storage)",
          "Vercel (website hosting and privacy-friendly page statistics)",
          "Pesapal (payment processing)",
          "Cal.com (consultation scheduling)",
          "Resend (sending service emails)",
          "Google Analytics and Zoho SalesIQ (visitor statistics and live chat, only if you accept cookies)",
        ],
      },
      {
        heading: "Where your information is stored",
        body: [
          "Some of these providers store and process information on servers outside Rwanda. When you use our website or services, your information may be transferred to and stored in those countries.",
        ],
      },
      {
        heading: "Cookies",
        body: [
          "The client portal uses storage in your browser to keep you signed in. With your consent, Google Analytics and Zoho SalesIQ also set cookies. You can change your choice at any time using the “Cookie settings” link at the bottom of any page.",
        ],
      },
      {
        heading: "How long we keep it",
        body: [
          "We keep your information for as long as we are providing services to you and afterwards for as long as needed to meet legal, tax and accounting requirements. You can ask us to delete information we no longer need.",
        ],
      },
      {
        heading: "Your rights",
        body: [
          "Under Rwanda's Law No. 058/2021 on the protection of personal data and privacy, you can ask us to:",
        ],
        list: [
          "tell you what personal information we hold about you and give you a copy;",
          "correct information that is wrong or incomplete;",
          "delete your information, or stop or restrict how we use it;",
          "send your information to you or another provider in a usable format;",
          "withdraw consent you have given, for example for cookies.",
        ],
      },
      {
        heading: "Security",
        body: [
          "Access to client records is limited to you and authorised members of our team. Documents are stored privately and opened through links that expire. No online service can be guaranteed completely secure, but we work to protect your information and will tell you if a breach affects you.",
        ],
      },
      {
        heading: "Children",
        body: [
          "Our services are for adults. When a family relocates, we collect information about children only from their parent or guardian and only as needed to plan the move.",
        ],
      },
      {
        heading: "Contact us",
        body: [
          `To use any of these rights or ask a question about this policy, email ${EMAIL} or write to ${COMPANY}, ${ADDRESS}. We may update this policy; the date at the top shows the latest version.`,
        ],
      },
    ],
  },

  terms: {
    title: "Terms of Service",
    intro: `These terms apply when you use lautureglobal.com, our client portal, or buy a service package from ${COMPANY}. By using the website or buying a package you agree to them.`,
    sections: [
      {
        heading: "Our services",
        body: [
          "We provide consultation, coaching and practical assistance for people exploring, relocating to or investing in Rwanda. What each package includes is described on the Services page at the time you buy it.",
          "We give guidance based on our knowledge and experience. Decisions by government bodies and other third parties, such as visas, permits, company registration, property and banking, are outside our control, and we cannot guarantee their outcome or timing.",
        ],
      },
      {
        heading: "Your account",
        body: [
          "You are responsible for keeping your portal password confidential and for giving us accurate information. Tell us promptly if you think someone else has accessed your account.",
        ],
      },
      {
        heading: "Prices and payment",
        body: [
          "Package prices are shown in US dollars on the Services page. Payments are processed securely by Pesapal using Mobile Money or card; your provider may apply its own charges or exchange rate. Your package is confirmed once we receive full payment.",
        ],
      },
      {
        heading: "Consultations",
        body: [
          "Consultations are booked through our online calendar. Please give us reasonable notice if you need to reschedule, using the link in your booking confirmation.",
        ],
      },
      {
        heading: "Refunds and cancellations",
        body: ["Refunds and cancellations are covered by our Refund & Cancellation Policy, which forms part of these terms."],
      },
      {
        heading: "Travel and third-party services",
        body: [
          "Tours, accommodation, transport and similar services are provided by independent partners under their own terms. We introduce and coordinate, but each partner is responsible for the service it provides.",
        ],
      },
      {
        heading: "Our content",
        body: [
          "The guides, documents and materials we share are for your personal use in planning your own journey. Please do not republish or resell them without our written permission.",
        ],
      },
      {
        heading: "Liability",
        body: [
          "We will provide our services with reasonable care and skill. To the extent the law allows, we are not liable for indirect or consequential losses, or for losses caused by third parties or events outside our reasonable control, and our total liability for a package is limited to the amount you paid for it. Nothing in these terms limits any rights you have that cannot legally be limited.",
        ],
      },
      {
        heading: "Changes and governing law",
        body: [
          "We may update these terms; the version in force when you buy a package applies to that package. These terms are governed by the laws of the Republic of Rwanda, and disputes will be handled by the competent courts in Kigali after we have first tried in good faith to resolve them with you.",
        ],
      },
      {
        heading: "Contact",
        body: [`Questions about these terms: ${EMAIL}, or ${COMPANY}, ${ADDRESS}.`],
      },
    ],
  },

  // OWNER TO CONFIRM: the refund terms are a business decision. The text below only describes
  // the process and promises no specific amounts or time limits. Replace it with the agreed terms.
  refunds: {
    title: "Refund & Cancellation Policy",
    intro: `We want you to be confident when you buy a package from ${COMPANY}. This page explains how to cancel and how refund requests are handled.`,
    sections: [
      {
        heading: "How to cancel or ask for a refund",
        body: [
          `Email ${EMAIL} from the address you used to buy your package, with your name and your transaction reference (it starts with “LG-” and is in your payment confirmation email and client portal).`,
        ],
      },
      {
        heading: "How we decide",
        body: [
          "Each request is reviewed individually. We take into account how much of the package has already been delivered, such as consultations held and documents or plans prepared for you, and any costs we have already paid to third parties on your behalf.",
        ],
      },
      {
        heading: "How refunds are paid",
        body: [
          "Approved refunds are returned through Pesapal to the payment method you used. The time it takes to reach you depends on your bank or Mobile Money provider.",
        ],
      },
      {
        heading: "Failed or duplicate payments",
        body: [
          "If you were charged but your payment shows as failed or pending, or you were charged twice, contact us with your transaction reference and we will investigate with Pesapal and correct it.",
        ],
      },
      {
        heading: "Rescheduling consultations",
        body: ["You can reschedule a consultation using the link in your booking confirmation email."],
      },
    ],
  },
};
