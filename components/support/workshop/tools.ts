/** Lo que hay sobre la mesa de la portada, con su función en palabras sencillas. */
export const tools = [
  { id: "destornillador", name: "Destornillador", use: "Abre tu equipo sin dañar los tornillos." },
  { id: "tornillos", name: "Charola con tornillos", use: "Cada tornillo regresa a su lugar." },
  { id: "pinzas", name: "Pinzas", use: "Sujetan los cables y piezas más pequeñas." },
  { id: "pasta", name: "Pasta térmica", use: "Ayuda al procesador a soltar el calor." },
  { id: "ram", name: "Memoria RAM", use: "Mantiene abiertos tus programas a la vez." },
  { id: "ssd", name: "SSD", use: "Guarda tu sistema y tus archivos." },
  { id: "lampara", name: "Lámpara con lupa", use: "Deja ver las fallas muy pequeñas." }
] as const;
export type Tool = (typeof tools)[number]["id"];
