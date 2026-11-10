import { Component, type ErrorInfo, type ReactNode } from "react";
import { CONTACT } from "@/lib/contact";

type Props = { children: ReactNode };
type State = { failed: boolean; chunkError: boolean };

// Catches render errors so one broken page shows a helpful message instead of a blank screen.
class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, chunkError: false };

  static getDerivedStateFromError(error: unknown): State {
    // After a new deploy, an open tab can ask for page files that no longer exist.
    const message = error instanceof Error ? error.message : String(error);
    const chunkError = /dynamically imported module|Importing a module script failed|Failed to fetch/i.test(message);
    return { failed: true, chunkError };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error("Page crashed", error, info.componentStack);
    // A stale tab after a deploy fixes itself with one reload; guard against reload loops.
    if (this.state.chunkError) {
      try {
        if (!sessionStorage.getItem("lg-reloaded")) {
          sessionStorage.setItem("lg-reloaded", "1");
          window.location.reload();
        }
      } catch {
        /* storage blocked: fall through to the message */
      }
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="min-h-screen flex items-center justify-center bg-[hsl(226_65%_10%)] px-4 text-center">
        <div className="max-w-md text-primary-foreground">
          <p className="text-accent font-semibold text-sm tracking-widest uppercase mb-3">Something went wrong</p>
          <h1 className="font-heading text-3xl md:text-4xl font-bold mb-4">This page didn't load properly</h1>
          <p className="text-primary-foreground/70 mb-8">
            Please reload the page. If it keeps happening, message us on WhatsApp at {CONTACT.phoneDisplay} and we'll
            help you directly.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-accent text-accent-foreground font-semibold px-6 py-3"
            >
              Reload page
            </button>
            <a href="/" className="rounded-lg border border-primary-foreground/40 px-6 py-3 font-medium">
              Go to homepage
            </a>
          </div>
        </div>
      </main>
    );
  }
}

export default ErrorBoundary;
