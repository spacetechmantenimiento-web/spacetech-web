import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.spacetech.com.mx",
      lastModified: new Date("2026-12-29"),
      changeFrequency: "monthly",
      priority: 1
    },
    {
      url: "https://www.spacetech.com.mx/soporte-tecnico",
      lastModified: new Date("2026-12-29"),
      changeFrequency: "monthly",
      priority: 0.8
    }
  ];
}
