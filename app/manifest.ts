import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Space Tech",
    short_name: "Space Tech",
    description:
      "Desarrollo web, soluciones digitales y soporte técnico profesional en Ciudad de México.",
    start_url: "/",
    display: "standalone",
    background_color: "#050B1F",
    theme_color: "#050B1F",
    icons: [
      {
        src: "/favicon-64.png",
        sizes: "64x64",
        type: "image/png"
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "any"
      }
    ]
  };
}
