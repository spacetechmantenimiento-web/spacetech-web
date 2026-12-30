import { businessUrl, homeServiceUrl, supportWhatsapp } from "../support-data";

export const places = [
  { id: "domicilio", name: "A domicilio", text: "Vamos a tu casa cuando el servicio lo permite. Antes confirmamos la cobertura.", cta: "Solicitar visita", href: homeServiceUrl },
  { id: "oficina", name: "En oficina, con cita", text: "Eje 1 Nte. 135, Moctezuma 2da Secc. Lunes a viernes, de 9:00 a 19:00.", cta: "Agendar mi cita", href: supportWhatsapp("Hola SpaceTech, quiero agendar una cita en su oficina para revisar mi equipo.") },
  { id: "negocios", name: "Para negocios", text: "Cuidamos las computadoras de tu equipo de trabajo. También atendemos varias a la vez.", cta: "Hablar de mi negocio", href: businessUrl },
  { id: "reacondicionados", name: "Equipos reacondicionados", text: "Revisados y listos para volver a usarse. Pregúntanos qué hay disponible.", cta: "Preguntar por uno", href: supportWhatsapp("Hola SpaceTech, quiero preguntar por equipos reacondicionados.") }
] as const;

export type PlaceId = typeof places[number]["id"];
