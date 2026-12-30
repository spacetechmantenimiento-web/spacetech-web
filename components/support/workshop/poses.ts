import type { SymptomPart } from "../symptoms";

/** Dónde va cada pieza en cada escena. Medidas en em: x a la derecha, y hacia arriba en negativo, z hacia quien mira. */
export type Vec = readonly [x: number, y: number, z: number];
export type Part = { at: Vec; turn?: Vec; scale?: number; lit?: boolean; dim?: boolean; hide?: boolean; away?: boolean };
export type Camera = { x: number; y: number; scale: number; rx: number; ry: number };
export type Pose = { camera: Camera; parts: Record<string, Part> };
export type LaptopScene = "revisamos" | "proponemos" | "reparamos" | "verificamos";

/** Dónde descansa cada pieza sobre la base. */
export const closed: Record<string, Part> = {
  tray: { at: [0, -0.84, 0] }, battery: { at: [0, -2.1, 11] }, board: { at: [8, -1.7, -8] },
  ram1: { at: [7, -2.7, -12.7] }, ram2: { at: [7, -2.7, -6.5] }, ssd: { at: [20.8, -2.7, -13.8] },
  cpu: { at: [-5.4, -2.7, -8] }, pipe: { at: [-9.4, -3.6, -8] }, fan: { at: [-20.6, -2.5, -8] },
  deck: { at: [0, -1.7, 0] }, lid: { at: [0, -1.5, -19.5], turn: [14, 0, 0] },
  shadow: { at: [0, 0, 0] }, beam: { at: [0, 0, 0], hide: true }
};
export const inside = ["battery", "board", "ram1", "ram2", "ssd", "cpu", "pipe", "fan"] as const;

/** Levanta un grupo de piezas y aplica cambios sueltos. */
function arrange(lift: Partial<Record<"inside" | "deck", number>>, changes: Record<string, Partial<Part>> = {}) {
  const parts: Record<string, Part> = {};
  for (const [name, part] of Object.entries(closed)) {
    const up = name === "deck" || name === "lid" ? lift.deck ?? 0 : (inside as readonly string[]).includes(name) ? lift.inside ?? 0 : 0;
    const change = changes[name] ?? {};
    parts[name] = { ...part, at: [part.at[0], part.at[1] - up, part.at[2]], ...change };
  }
  return parts;
}
export const above = (name: string, by: number, side: Vec = [0, 0, 0]): Vec => {
  const [x, y, z] = closed[name].at;
  return [x + side[0], y - by + side[1], z + side[2]];
};

/** Cerrada: base, teclado y tapa juntos; lo de adentro no se dibuja. */
const whole = () => arrange({}, { ...Object.fromEntries(inside.map(name => [name, { hide: true }])) });
/** Abierta: sin teclado y con la pantalla en su bisagra, para ver las piezas sin perder la laptop. */
const open = (changes: Record<string, Partial<Part>>) => arrange({}, { deck: { at: [0, -30, 0], hide: true, away: true }, lid: { at: [0, -0.9, -19.6], turn: [16, 0, 0] }, ...changes });

const cam = (x: number, y: number, scale: number, rx: number, ry: number): Camera => ({ x, y, scale, rx, ry });

/** Las cuatro escenas de la película, quietas en su mejor momento. */
export function laptopPose(scene: LaptopScene, wide: boolean): Pose {
  switch (scene) {
    case "revisamos":
      return {
        camera: wide ? cam(1, 24, 0.68, -25, -28) : cam(1.8, 14.5, 0.4, -25, -22),
        parts: arrange({ inside: 12, deck: 33 }, { beam: { at: [0, -25, 0], hide: false } })
      };
    case "proponemos":
      return {
        camera: wide ? cam(0, 19, 0.92, -29, -23) : cam(-0.4, 9, 0.47, -31, -18),
        parts: open({
          fan: { at: above("fan", 6), lit: true }, ram2: { at: above("ram2", 6, [0, 0, 1]), lit: true }, ssd: { at: above("ssd", 6), lit: true },
          battery: { dim: true }, board: { dim: true }, ram1: { dim: true }, cpu: { dim: true }, pipe: { dim: true }
        })
      };
    case "reparamos":
      return {
        camera: wide ? cam(-2, 17, 0.92, -36, -22) : cam(-0.6, 8, 0.47, -38, -16),
        parts: open({ ssd: { at: above("ssd", 6, [wide ? 9 : 5, 0, 0]), lit: true }, ram2: { at: above("ram2", 5, [0, 0, 2]), turn: [-28, 0, 0], lit: true }, fan: { at: above("fan", 5), lit: true } })
      };
    case "verificamos":
      return { camera: wide ? cam(0, 22, 1.04, -14, -20) : cam(-0.6, 9.5, 0.53, -14, -16), parts: whole() };
  }
}

/** Etiqueta con línea guía: sale de un punto de la pieza (`on`) y termina a `to` em de distancia en pantalla. */
export type Tag = { text: string; on: Vec; to: readonly [x: number, y: number] };

/* ---------- Falla elegida: qué se levanta, qué se ilumina y dónde va su etiqueta ---------- */
const checks: Record<SymptomPart, { parts: Record<string, Partial<Part>>; on: Vec; wide: Tag["to"]; tall: Tag["to"] }> = {
  ventilador: { parts: { fan: { at: above("fan", 6) } }, on: [-26, -8.4, -10], wide: [-5, -9], tall: [-1, -7] },
  disipador: { parts: { pipe: { at: above("pipe", 6) }, cpu: { at: above("cpu", 2.6) } }, on: [-13, -8.6, -7], wide: [-20.5, 7.4], tall: [-6.4, 12.4] },
  ram: { parts: { ram2: { at: above("ram2", 6, [0, 0, 1]) } }, on: [9, -8.4, -8], wide: [2, -10], tall: [1, -5.6] },
  ssd: { parts: { ssd: { at: above("ssd", 6) } }, on: [26, -8.4, -13], wide: [8, 4], tall: [0.8, 8.5] },
  bateria: { parts: { battery: { at: above("battery", 3.5) } }, on: [-22, -5.6, 13], wide: [-9, 5], tall: [-1, 7] },
  tarjeta: { parts: { board: {} }, on: [25, -1.7, -2], wide: [8, 5], tall: [-0.2, 8.4] }
};
const symptomCamera = (wide: boolean) => (wide ? cam(1, 19, 0.9, -31, -25) : cam(0, 0, 0.5, -33, -20));
export function symptomPose(parts: readonly SymptomPart[], wide: boolean): Pose {
  const lit = Object.assign({}, ...parts.map(part => Object.fromEntries(Object.entries(checks[part].parts).map(([name, change]) => [name, { ...change, lit: true }]))));
  return { camera: symptomCamera(wide), parts: parts.length ? open(lit) : whole() };
}
export const symptomTags = (parts: readonly SymptomPart[], names: Record<SymptomPart, string>, wide: boolean): Tag[] =>
  parts.map(part => ({ text: names[part], on: checks[part].on, to: checks[part][wide ? "wide" : "tall"] }));

/* ---------- Los cinco servicios, con la misma laptop ---------- */
export const servicePoses = ["diagnostico", "preventivo", "correctivo", "actualizacion", "software"] as const;
export type ServicePose = (typeof servicePoses)[number];
const serviceChecks: Record<Exclude<ServicePose, "diagnostico" | "software">, SymptomPart[]> = { preventivo: ["ventilador"], correctivo: ["bateria", "tarjeta"], actualizacion: ["ram", "ssd"] };
export function servicePose(name: ServicePose, wide: boolean): Pose {
  const base = wide ? cam(0, 19, 0.88, -29, 24) : cam(0, 0, 0.5, -31, 20);
  if (name === "diagnostico") return { camera: wide ? cam(-1, 24, 0.64, -24, 26) : cam(0, 5, 0.36, -24, 22), parts: arrange({ inside: 12, deck: 33 }, { beam: { at: [0, -25, 0] } }) };
  if (name === "software") return { camera: wide ? cam(0, 20, 0.92, -17, 20) : cam(0, 0, 0.5, -17, 17), parts: whole() };
  return { ...symptomPose(serviceChecks[name], wide), camera: base };
}
export function serviceTags(name: ServicePose, wide: boolean): Tag[] {
  switch (name) {
    case "preventivo": return [{ text: "Ventilador limpio", on: [-26, -8.4, -4], to: wide ? [2, -11] : [2, -9] }];
    case "correctivo": return [{ text: "Batería", on: [22, -5.6, 15], to: wide ? [1, 7] : [0, 7] }, { text: "Tarjeta madre", on: [27, -1.7, -14], to: wide ? [6, -8] : [-1, -11] }];
    case "actualizacion": return [{ text: "RAM", on: [9, -8.4, -8], to: wide ? [-3, -10] : [-2, -8] }, { text: "SSD", on: [26, -8.4, -13], to: wide ? [7, -4] : [1, -8] }];
    default: return [];
  }
}

export function laptopTags(scene: LaptopScene, wide: boolean): Tag[] {
  switch (scene) {
    case "revisamos":
      return wide ? [{ text: "Teclado", on: [29, -34, 2], to: [6, 3] }, { text: "Piezas", on: [26, -14, -6], to: [8, 3] }, { text: "Base", on: [29, -1, 2], to: [8, -1.5] }] : [{ text: "Teclado", on: [-29, -34, 0], to: [-0.2, -5] }, { text: "Piezas", on: [-26, -14, 0], to: [-2.4, -4] }, { text: "Base", on: [-28, -1, 16], to: [-0.2, 6] }];
    case "proponemos":
      return wide ? [{ text: "Ventilador", on: [-26, -8.4, -10], to: [-5, -9] }, { text: "RAM", on: [9, -8.4, -8], to: [2, -10] }, { text: "SSD", on: [26, -8.4, -13], to: [9, 4] }] : [{ text: "Ventilador", on: [-26, -8.4, -10], to: [-0.2, -7] }, { text: "RAM", on: [9, -8.4, -8], to: [1, -8] }, { text: "SSD", on: [24, -8.4, -13], to: [0.8, 8.5] }];
    case "reparamos":
      return wide ? [{ text: "Ventilador limpio", on: [-26, -7.4, -10], to: [-5, -9] }, { text: "RAM", on: [9, -9, -7], to: [2, -11] }, { text: "SSD nuevo", on: [35, -8.4, -13], to: [1.5, 8] }] : [{ text: "Limpio", on: [-26, -7.4, -10], to: [-0.2, -7] }, { text: "RAM", on: [6, -9, -7], to: [-1, -9] }, { text: "SSD nuevo", on: [27, -8.4, -14], to: [-0.2, -14] }];
    default:
      return [];
  }
}

const PERSPECTIVE = 190;
/** Dónde se ve en pantalla un punto de la escena: el mismo cálculo que hace el navegador con la cámara. */
export function project([x, y, z]: Vec, { x: cx, y: cy, scale, rx, ry }: Camera) {
  const a = (ry * Math.PI) / 180, b = (rx * Math.PI) / 180;
  const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a);
  const y2 = y * Math.cos(b) - z1 * Math.sin(b), z2 = y * Math.sin(b) + z1 * Math.cos(b);
  const zoom = PERSPECTIVE / (PERSPECTIVE - z2);
  return { x: (x1 * scale + cx) * zoom, y: (y2 * scale + cy) * zoom };
}
