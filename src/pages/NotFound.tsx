import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const NotFound = () => (
  <>
    <Navbar />
    <main className="flex min-h-[70vh] items-center justify-center bg-background px-4 pt-16">
      <div className="text-center max-w-md py-20">
        <p className="text-accent font-semibold text-sm tracking-widest uppercase mb-3">404</p>
        <h1 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">Page not found</h1>
        <p className="text-muted-foreground mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button variant="gold" asChild>
            <Link to="/">Return to Home</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/services">See our services</Link>
          </Button>
        </div>
      </div>
    </main>
    <Footer />
  </>
);

export default NotFound;
