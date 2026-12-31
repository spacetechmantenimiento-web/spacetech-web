import { LandingPage } from "@/components/landing-page";

const structuredData = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "SpaceTech",
  url: "https://www.spacetech.com.mx",
  image: "https://www.spacetech.com.mx/og-image.png",
  telephone: "+52 56 5574 5468",
  email: "contacto@spacetech.com.mx",
  description:
    "Desarrollo web, software, soluciones tecnológicas y soporte técnico para negocios y personas en Ciudad de México.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Eje 1 Nte. 135",
    addressLocality: "Venustiano Carranza",
    addressRegion: "Ciudad de México",
    postalCode: "15530",
    addressCountry: "MX"
  },
  areaServed: {
    "@type": "City",
    name: "Ciudad de México"
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "19:00"
    }
  ],
  knowsAbout: [
    "Sistemas administrativos",
    "Desarrollo web",
    "Software a medida",
    "Automatización",
    "Soporte técnico",
    "Mantenimiento de computadoras"
  ]
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <LandingPage />
    </>
  );
}
