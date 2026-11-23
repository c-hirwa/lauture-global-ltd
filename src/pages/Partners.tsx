import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, Building2, Hotel, Compass, Home, ImageIcon, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { partnerGroups } from "@/data/partners";

const groupIcons: Record<string, React.ElementType> = {
  "Hotels, Lodges & Resorts": Hotel,
  "Tours & Safaris": Compass,
  "Real Estate & Relocation": Home,
};

const Partners = () => {
  return (
    <>
      <Navbar />
      <main className="pt-16">
        {/* HERO */}
        <section className="relative bg-primary text-primary-foreground py-24 md:py-32 overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ background: "var(--gradient-radial)" }} />
          <div className="container relative z-10 max-w-3xl">
            <span className="inline-block px-4 py-1.5 rounded-full bg-accent/15 text-accent text-xs font-semibold tracking-widest uppercase mb-4">
              Our Partners
            </span>
            <h1 className="font-heading text-4xl md:text-6xl font-semibold leading-tight mb-6">
              Our Strategic <span className="text-gradient-gold italic">Partners</span>
            </h1>
            <p className="text-primary-foreground/85 text-lg leading-relaxed">
              A growing network of trusted hotels, lodges, tour operators and real estate partners across Rwanda, Uganda and Kenya, selected to give our clients reliable, high-quality experiences.
            </p>
          </div>
        </section>

        {/* GROUPS */}
        <section className="bg-background py-24 md:py-32">
          <div className="container space-y-20">
            {partnerGroups.map((group) => {
              const Icon = groupIcons[group.group] ?? Building2;
              return (
                <div
                  key={group.group}
                >
                  <h2 className="font-heading text-2xl md:text-3xl font-semibold text-accent mb-8 flex items-center gap-3">
                    <Icon size={26} className="text-accent" />
                    {group.group}
                  </h2>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {group.items.map((partner) => (
                      <article
                        key={partner.name}
                        className="group flex flex-col rounded-2xl overflow-hidden bg-card border border-border hover:border-accent/60 transition-colors duration-300 premium-shadow"
                      >
                        <div className="relative h-48 bg-muted overflow-hidden flex items-center justify-center">
                          {partner.image ? (
                            <img
                              src={partner.image}
                              alt={partner.name}
                              className="w-full h-full object-cover"
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                              <ImageIcon size={32} />
                              <span className="text-xs uppercase tracking-widest">Photo unavailable</span>
                            </div>
                          )}
                        </div>
                        <div className="p-6 flex flex-col flex-1">
                          <p className="text-accent text-xs font-semibold uppercase tracking-wider mb-1.5">
                            {partner.category}
                          </p>
                          <h3 className="font-heading text-lg font-semibold text-foreground leading-snug mb-1.5">
                            {partner.name}
                          </h3>
                          <p className="flex items-start gap-1.5 text-xs text-muted-foreground mb-4">
                            <MapPin size={14} className="text-accent shrink-0 mt-px" aria-hidden="true" />
                            {partner.location}
                          </p>
                          <p className="text-muted-foreground text-sm leading-relaxed mb-5 flex-1">
                            {partner.description}
                          </p>
                          {partner.website ? (
                            <a
                              href={partner.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
                              aria-label={`Visit ${partner.name} website (opens in a new tab)`}
                            >
                              Visit website <ExternalLink size={14} aria-hidden="true" />
                            </a>
                          ) : (
                            <Link
                              to="/contact"
                              className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
                            >
                              Book through Lauture Global <ArrowRight size={14} aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-secondary/40 py-24 md:py-28 border-t border-border">
          <div className="container text-center max-w-2xl mx-auto">
            <h2 className="font-heading text-3xl md:text-4xl font-semibold text-foreground mb-4">
              Interested in partnering with us?
            </h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Join our growing network of trusted partners across East Africa and help us deliver exceptional experiences for our clients.
            </p>
            <Button variant="gold" size="lg" asChild className="px-8">
              <Link to="/contact">
                Contact Us <ArrowRight size={18} />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default Partners;
