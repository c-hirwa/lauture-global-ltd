import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { LEGAL_DOCS, LEGAL_LAST_UPDATED } from "@/data/legal";

const OTHER_LINKS = [
  { doc: "privacy", to: "/privacy", label: "Privacy Policy" },
  { doc: "terms", to: "/terms", label: "Terms of Service" },
  { doc: "refunds", to: "/refunds", label: "Refund & Cancellation Policy" },
] as const;

const Legal = ({ doc }: { doc: keyof typeof LEGAL_DOCS }) => {
  const { title, intro, sections } = LEGAL_DOCS[doc];
  return (
    <>
      <Navbar />
      <main className="pt-16">
        <section className="bg-primary py-16">
          <div className="container max-w-3xl">
            <p className="text-accent font-semibold text-sm tracking-widest uppercase mb-3">Legal</p>
            <h1 className="font-heading text-4xl md:text-5xl font-bold text-primary-foreground mb-3">{title}</h1>
            <p className="text-primary-foreground/60 text-sm">Last updated: {LEGAL_LAST_UPDATED}</p>
          </div>
        </section>

        <section className="py-14">
          <div className="container max-w-3xl">
            <p className="text-foreground/80 leading-relaxed mb-10">{intro}</p>
            <div className="space-y-9">
              {sections.map((s) => (
                <section key={s.heading}>
                  <h2 className="font-heading text-xl md:text-2xl font-bold text-foreground mb-3">{s.heading}</h2>
                  {s.body?.map((p) => (
                    <p key={p.slice(0, 40)} className="text-foreground/80 leading-relaxed mb-3">
                      {p}
                    </p>
                  ))}
                  {s.list && (
                    <ul className="list-disc pl-5 space-y-2 text-foreground/80 leading-relaxed">
                      {s.list.map((item) => (
                        <li key={item.slice(0, 40)}>{item}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            <nav aria-label="Other policies" className="mt-14 pt-6 border-t border-border flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {OTHER_LINKS.filter((l) => l.doc !== doc).map((l) => (
                <Link key={l.to} to={l.to} className="text-accent font-semibold hover:underline">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default Legal;
