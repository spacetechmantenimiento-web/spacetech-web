import { Footer } from "@/components/home/footer";
import { Launch } from "@/components/home/launch";
import { MotionProvider } from "@/components/home/motion-provider";
import { Navbar } from "@/components/home/navbar";
import { ProjectsSection } from "@/components/home/projects-section";
import { About } from "@/components/home/sections/about";
import { Care } from "@/components/home/sections/care";
import { Farewell } from "@/components/home/sections/farewell";
import { Visit } from "@/components/home/sections/visit";
import { mostrarProyectos } from "@/components/home/site-data";
import { Solutions } from "@/components/home/solutions/solutions";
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
          {mostrarProyectos && <ProjectsSection />}
          <Care />
          <About />
          <Visit />
          <Farewell />
        </main>
        <Footer />
        <WhatsAppFloat />
      </div>
    </MotionProvider>
  );
}
