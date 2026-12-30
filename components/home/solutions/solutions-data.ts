const whatsapp = (message: string) => `https://wa.me/525655745468?text=${encodeURIComponent(message)}`;

/** Avance en que cada solución se ve completa: lo usan los nombres de paso, el teclado y la versión sin movimiento. */
export const HOLDS = [0.195, 0.45, 0.71, 0.965] as const;

/** Las cuatro escenas de "Una pantalla, cuatro soluciones", en orden. */
export const solutions = [
  {
    id: "pos",
    name: "Punto de venta y sistemas",
    short: "Punto de venta",
    text: "Tu punto de venta completo: equipo, impresora y software.",
    cta: "Quiero mi punto de venta",
    href: whatsapp("Hola SpaceTech, quiero un punto de venta para mi negocio.")
  },
  {
    id: "web",
    name: "Sitios web",
    short: "Sitios web",
    text: "Una página que explica lo que haces y facilita que te escriban.",
    cta: "Quiero mi página",
    href: whatsapp("Hola SpaceTech, quiero una página web para mi negocio.")
  },
  {
    id: "software",
    name: "Software a medida",
    short: "A medida",
    text: "Cuando ninguna app hace lo que necesitas, la construimos.",
    cta: "Platicar mi idea",
    href: whatsapp("Hola SpaceTech, quiero platicar una idea de software a medida.")
  },
  {
    id: "flow",
    name: "Automatización",
    short: "Automatización",
    text: "Menos capturas repetidas y menos olvidos.",
    cta: "Automatizar mi proceso",
    href: whatsapp("Hola SpaceTech, quiero automatizar un proceso de mi negocio.")
  }
] as const;

export type SolutionId = (typeof solutions)[number]["id"];
