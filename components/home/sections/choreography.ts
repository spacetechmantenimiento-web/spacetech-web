import { ease, mix, ramp } from "../film/timing";
import { project, type Camera, type Vec } from "../../support/workshop/poses";

/** Recorridos de Nosotros, Ubícanos y Cierre: del avance del scroll (0 a 1) a posiciones. Medidas en em. */
export type View = "wide" | "tall";
export const views: View[] = ["wide", "tall"];

/** Cuando algo aterriza: se pasa un poco y regresa. */
const settle = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

/* ---------- Curvas ---------- */
type Point = readonly [x: number, y: number];
type Curve = { d: string; length: number; at: (share: number) => { x: number; y: number; angle: number } };
/** Une tramos de Bézier. `at` avanza por distancia, no por parámetro: así la velocidad es pareja. */
function curve([start, ...rest]: readonly Point[]): Curve {
  const table = [{ x: start[0], y: start[1], length: 0 }];
  for (let index = 0; index < rest.length; index += 3) {
    const [a, b, c, d] = [index ? rest[index - 1] : start, rest[index], rest[index + 1], rest[index + 2]];
    for (let step = 1; step <= 80; step++) {
      const t = step / 80, u = 1 - t, last = table[table.length - 1];
      const [x, y] = [0, 1].map(axis => u * u * u * a[axis] + 3 * u * u * t * b[axis] + 3 * u * t * t * c[axis] + t * t * t * d[axis]);
      table.push({ x, y, length: last.length + Math.hypot(x - last.x, y - last.y) });
    }
  }
  const total = table[table.length - 1].length;
  return {
    length: total,
    d: `M${start.join(" ")}${Array.from({ length: rest.length / 3 }, (_, index) => `C${rest.slice(index * 3, index * 3 + 3).map(point => point.join(" ")).join(" ")}`).join("")}`,
    at(share) {
      const goal = Math.min(1, Math.max(0, share)) * total;
      const index = Math.max(1, table.findIndex(({ length }) => length >= goal - 1e-9));
      const [from, to] = [table[index - 1], table[index]], t = (goal - from.length) / (to.length - from.length);
      return { x: mix(from.x, to.x, t), y: mix(from.y, to.y, t), angle: (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI };
    }
  };
}

/* ---------- Nosotros ---------- */
export const shopCameras: Record<View, Camera> = { wide: { x: 0, y: 0, scale: 1, rx: -33, ry: -30 }, tall: { x: 0, y: 0, scale: 0.53, rx: -40, ry: -30 } };
export const ORBIT = 34;
/** Lugar de cada módulo en la órbita, visto desde la cámara: 0 a la derecha, 90 al frente. En el orden en que se conectan. */
const seats: Record<View, readonly number[]> = { wide: [216, 324, 36, 144], tall: [236, 304, 56, 124] };
const turnOf = (index: number) => 0.05 + index * 0.185;
/** Del ángulo en pantalla al ángulo en el piso, descontando el giro de la cámara. */
export const floorAngle = (index: number, view: View) => seats[view][index] + shopCameras[view].ry;
/** Dónde sale cada conexión: en la orilla de la base del negocio, para no cruzarla. */
export function baseEdge(angle: number) {
  const a = (angle * Math.PI) / 180;
  return Math.min(13.7 / Math.max(1e-6, Math.abs(Math.cos(a))), 13.2 / Math.max(1e-6, Math.abs(Math.sin(a))));
}
export function sampleAbout(p: number, view: View) {
  const modules = seats[view].map((_, index) => {
    const start = turnOf(index), arrive = ease(p, start, start + 0.15);
    // En celular entra por el costado, para no pasar sobre el botón.
    const drift = view === "wide" ? 30 : index % 2 ? 14 : -14;
    const angle = ((floorAngle(index, view) + (1 - arrive) * drift) * Math.PI) / 180, radius = ORBIT + (1 - arrive) * (view === "wide" ? 8 : 2);
    const [x, z] = [radius * Math.cos(angle), radius * Math.sin(angle)];
    return { x, z, label: project([x, 0, z], shopCameras[view]), show: ramp(p, start, start + 0.07), line: ease(p, start + 0.13, start + 0.22) };
  });
  const pop = ramp(p, 0.84, 0.96);
  return { modules, lit: modules.filter(({ line }) => line === 1).length, astro: { ...project([view === "wide" ? 3 : 5, -1.6, view === "wide" ? 10 : 11], shopCameras[view]), show: ramp(p, 0.84, 0.87), scale: 0.5 + 0.5 * settle(pop) } };
}

/* ---------- Ubícanos ---------- */
export const officeCameras: Record<View, Camera> = { wide: { x: 0, y: 0, scale: 1, rx: -30, ry: -32 }, tall: { x: 0, y: 0, scale: 0.54, rx: -32, ry: -32 } };
export const pinSpot: Record<View, Vec> = { wide: [0, -27, -4], tall: [0, -28, -4] };
/** La ruta va por el piso (x, z). Es un dibujo: no representa calles. */
export const routes: Record<View, Curve> = {
  wide: curve([[-32, 43], [-31, 38], [-29, 34], [-24, 34], [-19, 34], [8, 42], [8, 19]]),
  tall: curve([[-24, 56], [-20, 40], [8, 48], [8, 19]])
};
/** Rayas de la ruta hasta donde va trazada, sin máscaras: Safari no las dibuja dentro de una escena 3D. */
export function dashes(length: number, dash: number, gap: number) {
  const list: number[] = [];
  for (let from = 0; from < length; from += dash + gap) list.push(Math.min(dash, length - from), gap);
  if (!list.length) return "0 9999";
  list[list.length - 1] = 9999;
  return list.map(value => +value.toFixed(3)).join(" ");
}
/** Astro se detiene un paso antes de la puerta. */
const DOORSTEP: Record<View, number> = { wide: 0.9, tall: 0.86 };
export function sampleVisit(p: number, view: View) {
  const walk = ease(p, 0.06, 0.6), share = walk * DOORSTEP[view], spot = routes[view].at(share);
  const pace = Math.sin(walk * Math.PI * 7);
  const fall = ramp(p, 0.56, 0.72);
  return {
    route: ease(p, 0, 0.5),
    astro: { ...project([spot.x, 0, spot.y], officeCameras[view]), hop: walk > 0 && walk < 1 ? Math.abs(pace) * (view === "wide" ? 1.1 : 0.7) : 0, lean: walk > 0 && walk < 1 ? pace * 3 : 0 },
    pin: { ...project(pinSpot[view], officeCameras[view]), show: ramp(p, 0.56, 0.6), drop: (1 - settle(fall)) * -9 },
    card: ease(p, 0.68, 0.84)
  };
}

/* ---------- Cierre ---------- */
/** La estela, en unidades de su propio dibujo (10 por em). Termina junto a los botones. */
export const trails: Record<View, Curve> = {
  wide: curve([[20, 560], [250, 560], [470, 470], [640, 330], [720, 264], [800, 190], [872, 92]]),
  tall: curve([[10, 330], [120, 330], [200, 270], [262, 200], [290, 168], [312, 138], [330, 104]])
};
export function sampleFarewell(p: number, view: View) {
  // Arranca despacio, como todo despegue, y frena al llegar.
  const flight = mix(ramp(p, 0.04, 0.94) ** 2, ease(p, 0.04, 0.94), 0.55), spot = trails[view].at(flight), end = trails[view].at(1);
  const wave = ease(p, 0.1, 0.7);
  return {
    trail: flight,
    rocket: { x: (spot.x - end.x) / 10, y: (spot.y - end.y) / 10, turn: spot.angle - end.angle, show: ramp(p, 0.03, 0.08) },
    astro: { turn: mix(-13, -1, wave), hop: Math.sin(Math.PI * ramp(p, 0.55, 0.85)) * -1.6 }
  };
}
