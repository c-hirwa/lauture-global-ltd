import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CONSENT_OPEN_EVENT, getConsent, loadOptionalScripts, setConsent } from "@/lib/consent";

// Asks once before loading Google Analytics and the live-chat widget; remembers the answer.
const ConsentBanner = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const consent = getConsent();
    if (consent === "granted") {
      // Load after the page has painted so tracking never slows the first view.
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1500));
      idle(() => loadOptionalScripts());
    } else if (consent === null) {
      setOpen(true);
    }
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  if (!open) return null;

  const choose = (value: "granted" | "denied") => {
    setConsent(value);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4 animate-in slide-in-from-bottom-4 duration-300"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-accent/30 bg-[hsl(226_65%_10%)] text-primary-foreground shadow-2xl p-5 sm:flex sm:items-center sm:gap-6">
        <p className="text-sm text-primary-foreground/80 leading-relaxed mb-4 sm:mb-0">
          We'd like to use cookies for visitor statistics (Google Analytics) and our live chat (Zoho). The site works
          fine without them. See our{" "}
          <Link to="/privacy" className="text-accent underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
        <div className="flex gap-2 shrink-0">
          <Button variant="outline-light" size="sm" onClick={() => choose("denied")}>
            Decline
          </Button>
          <Button variant="gold" size="sm" onClick={() => choose("granted")}>
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConsentBanner;
