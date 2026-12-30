/** Las nueve piezas, en el orden en que se arman, con su función en palabras sencillas. */
export const pcParts = [
  { id: "case", name: "Gabinete", text: "Protege todo y deja correr el aire." },
  { id: "board", name: "Tarjeta madre", text: "Conecta todas las piezas entre sí." },
  { id: "cpu", name: "Procesador", text: "Hace los cálculos de cada tarea." },
  { id: "cooler", name: "Enfriamiento", text: "Saca el calor del procesador." },
  { id: "ram", name: "Memoria RAM", text: "Mantiene abiertos tus programas a la vez." },
  { id: "storage", name: "Almacenamiento", text: "Guarda tu sistema y tus archivos." },
  { id: "gpu", name: "Tarjeta gráfica", text: "Dibuja lo que ves: juegos, video y diseño." },
  { id: "psu", name: "Fuente", text: "Reparte la energía a cada pieza." },
  { id: "glass", name: "Panel de cristal", text: "Cierra el equipo y deja ver tu armado." }
] as const;
export type PcPart = (typeof pcParts)[number]["id"];

/** Qué piezas pesan más en cada uso. */
export const pcHighlights: Record<string, readonly PcPart[]> = {
  gaming: ["gpu", "cooler"], trabajo: ["ram", "storage"], estudio: ["storage", "ram"], diseno: ["gpu", "storage"], profesional: ["cooler", "ram"]
};
