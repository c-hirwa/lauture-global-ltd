// Cookie consent for the optional third-party tools: Google Analytics and Zoho live chat.
// Neither loads until the visitor accepts. (Vercel Analytics is cookieless and always on.)

const STORAGE_KEY = "lg-consent";
const GA_ID = "G-7ZG8WP140N";
const ZOHO_WIDGET =
  "https://salesiq.zoho.com/widget?wc=siq4360dc5157889bb0c90d101bcda0593b3145837f0f9ba67812c7467fd26c43f5";

export type Consent = "granted" | "denied";
export const CONSENT_OPEN_EVENT = "lg-consent-open";

export const getConsent = (): Consent | null => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
};

export const setConsent = (value: Consent) => {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* storage blocked: the choice lasts for this page view only */
  }
  if (value === "granted") loadOptionalScripts();
};

/** Lets any link (e.g. "Cookie settings" in the footer) reopen the banner. */
export const openConsentBanner = () => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));

type TrackedWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  $zoho?: { salesiq?: Record<string, unknown> };
};

let loaded = false;

const addScript = (src: string, id?: string) => {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  if (id) script.id = id;
  document.head.appendChild(script);
};

export function loadOptionalScripts() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  const w = window as TrackedWindow;

  // Google Analytics
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // gtag.js expects the raw `arguments` object, not an array.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", GA_ID);
  addScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);

  // Zoho SalesIQ live chat
  w.$zoho = w.$zoho || {};
  w.$zoho.salesiq = w.$zoho.salesiq || {
    ready() {
      // On phones the "Hey there!" teaser covers page buttons; keep just the chat icon.
      try {
        if (window.matchMedia("(max-width: 767px)").matches) {
          (w.$zoho!.salesiq as { floatbutton: { coin: { hidetooltip: () => void } } }).floatbutton.coin.hidetooltip();
        }
      } catch {
        /* widget API changed: leave the default behaviour */
      }
    },
  };
  addScript(ZOHO_WIDGET, "zsiqscript");
}
