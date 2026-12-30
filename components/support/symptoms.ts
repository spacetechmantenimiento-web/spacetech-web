import { supportProblems, supportWhatsapp } from "./support-data";

/** Piezas de la laptop que se iluminan con cada falla. */
export type SymptomPart = "ventilador" | "disipador" | "ram" | "ssd" | "bateria" | "tarjeta";
export const partNames: Record<SymptomPart, string> = { ventilador: "Ventilador", disipador: "Disipador", ram: "RAM", ssd: "SSD", bateria: "Batería", tarjeta: "Tarjeta madre" };

const answers: Record<string, { text: string; parts: SymptomPart[] }> = {
  "Se siente lenta": { text: "Puede faltarle memoria o tener un disco lento o muy lleno. Revisamos los dos y también el sistema.", parts: ["ram", "ssd"] },
  "Se calienta": { text: "Suele empezar por polvo en el ventilador o pasta térmica seca. Revisamos la ventilación y la temperatura.", parts: ["ventilador", "disipador"] },
  "No enciende": { text: "Puede ser el cargador o la fuente, la batería o la tarjeta madre. Probamos cada uno antes de proponerte algo.", parts: ["bateria", "tarjeta"] },
  "Se apaga": { text: "Puede ser calor o una falla de energía. Revisamos la temperatura, el ventilador y la batería.", parts: ["ventilador", "bateria"] },
  "Aparecen errores": { text: "Pueden venir del sistema, de un controlador, de la memoria o del disco. Primero ubicamos el origen.", parts: ["ram", "ssd"] },
  "Necesito más espacio": { text: "Vemos si basta con liberar espacio o si conviene un SSD más grande, compatible con tu equipo.", parts: ["ssd"] },
  "Quiero más rendimiento": { text: "Buscamos qué la frena hoy: memoria, disco, temperatura o configuración. Después te decimos qué conviene.", parts: ["ram", "ssd", "ventilador"] },
  "Quiero actualizarla": { text: "Revisamos qué piezas acepta tu equipo, como RAM o SSD, y cuáles sí valen la pena.", parts: ["ram", "ssd"] }
};

/** Las ocho opciones de siempre, ahora con respuesta corta, piezas y su mensaje de WhatsApp. */
export const symptoms = supportProblems.map(({ title, icon, message }) => {
  const whatsapp = `Hola SpaceTech, ${message}. Quiero solicitar un diagnóstico.`;
  return { title, icon, ...answers[title], whatsapp, href: supportWhatsapp(whatsapp) };
});
