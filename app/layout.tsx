import type { Metadata, Viewport } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import localFont from "next/font/local";
import "./globals.css";

// Sora se sirve desde @fontsource/sora, pero con next/font: se precarga y reserva
// el ancho correcto, para que los títulos no brinquen al cargar la tipografía.
const sora = localFont({
  src: [
    { path: "../node_modules/@fontsource/sora/files/sora-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../node_modules/@fontsource/sora/files/sora-latin-700-normal.woff2", weight: "700", style: "normal" }
  ],
  variable: "--font-sora",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.spacetech.com.mx"),
  title: "Space Tech | Soluciones Tecnológicas y Desarrollo Web en CDMX",
  description:
    "Space Tech ofrece soporte técnico profesional, mantenimiento de computadoras, desarrollo web, sistemas administrativos, automatización y soluciones digitales para empresas y particulares en Ciudad de México.",
  applicationName: "Space Tech",
  authors: [{ name: "Space Tech" }],
  creator: "Space Tech",
  publisher: "Space Tech",
  manifest: "/manifest.webmanifest",
  keywords: [
    "Space Tech",
    "servicio técnico CDMX",
    "mantenimiento de laptops",
    "desarrollo web CDMX",
    "recuperación de datos",
    "software a medida"
  ],
  alternates: {
    canonical: "https://www.spacetech.com.mx"
  },
  icons: {
    icon: [
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-64.png", sizes: "64x64", type: "image/png" }
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1
    }
  },
  openGraph: {
    title: "Space Tech",
    description: "Tu tecnología siempre en órbita.",
    url: "https://www.spacetech.com.mx",
    siteName: "Space Tech",
    type: "website",
    locale: "es_MX",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Space Tech - Tu tecnología siempre en órbita"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Space Tech",
    description: "Tu tecnología siempre en órbita.",
    images: ["/og-image.png"]
  }
};

export const viewport: Viewport = {
  themeColor: "#050B1F"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-MX" className={sora.variable}>
      <body className="bg-noche font-sans text-white antialiased">
        <noscript>
          <style>{`.premium-site [style*="opacity:0"] { opacity: 1 !important; transform: none !important; }`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
