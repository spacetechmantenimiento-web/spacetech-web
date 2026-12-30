import { BusinessSolutions } from "@/components/home/business-solutions";
import { FinalCTA } from "@/components/home/final-cta";
import { Footer } from "@/components/home/footer";
import { Launch } from "@/components/home/launch";
import { Location } from "@/components/home/location";
import { MotionProvider } from "@/components/home/motion-provider";
import { Navbar } from "@/components/home/navbar";
import { ProjectsSection } from "@/components/home/projects-section";
import { Solutions } from "@/components/home/solutions/solutions";
import { SupportSection } from "@/components/home/support-section";
import { WhatsAppFloat } from "@/components/home/whatsapp-float";

export function LandingPage() {
  return (
    <MotionProvider>
      {/* overflow-clip (no hidden) permite que la escena de portada quede fija. */}
      <div className="premium-site relative min-h-screen overflow-clip text-white">
        <a href="#contenido-principal" className="skip-link">Saltar al contenido principal</a>
        <Navbar />
        <main id="contenido-principal">
          <Launch />
          <Solutions />
          <ProjectsSection />
          <SupportSection />
          <BusinessSolutions />
          <Location />
          <FinalCTA />
        </main>
        <Footer />
        <WhatsAppFloat />
      </div>
    </MotionProvider>
  );
}
