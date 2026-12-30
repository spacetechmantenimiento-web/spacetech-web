import { clamp, ease, mix, ramp, track } from "../../home/film/timing";
import type { Camera, Vec } from "./poses";
import { homes, type LoosePart } from "./tower-homes";

/**
 * Coreografía de "Tu PC, pieza por pieza": función pura del scroll (0 a 1) a posiciones.
 * Cada pieza viaja en curva por fuera del gabinete, se alinea y entra derecha por el costado abierto.
 */
export const looseParts = Object.keys(homes) as LoosePart[];

/** Lo que ocupa cada pieza alrededor de su punto: [mínimo, máximo] por eje. */
export const bounds: Record<LoosePart, readonly [Vec, Vec]> = {
  board: [[-13.5, -31, 0], [13.5, 0, 0.1]], cpu: [[-3.4, -3.4, 0], [3.4, 3.4, 0.1]],
  cooler: [[-4.5, -13.4, -6.7], [7.2, 0.6, 7]], ram: [[-2.75, -13.6, -2.2], [2.75, 0, 2.2]],
  storage: [[-6.5, -8.6, -1.2], [6.5, 0, 1.2]], gpu: [[-16, -13, -2.3], [16, 0, 2.3]],
  psu: [[-9, -9.6, -8], [9, 0, 8]], glass: [[-21.8, -48.8, 0], [21.8, -1.6, 0.1]]
};
/** El marco del costado abierto: la pieza tiene que librarlo antes de moverse hacia los lados. */
export const OPENING = 11.2;

const START = 0.09;
const STEP = 0.096;
/** Dentro de cada paso: vuela, encaja, rebota y se queda quieta para leerla. */
const FLY = [0.02, 0.5] as const;
const BOUNCE = 0.18;
const HOLD = 0.84;
export const beginOf = (index: number) => START + index * STEP;
export const contactOf = (index: number) => beginOf(index) + STEP * FLY[1];
export const FANS_ON = contactOf(looseParts.indexOf("psu"));
export const LIGHTS_ON = contactOf(looseParts.indexOf("glass")) + 0.022;
export const CHOOSER = 0.925;

/** De dónde llega y cuánto viene girada. En celular entra de lado: arriba está el texto. */
const entrances: Record<LoosePart, { wide: Vec; tall: Vec; turn: Vec }> = {
  board: { wide: [58, -24, 20], tall: [56, 6, 18], turn: [14, -50, 12] },
  cpu: { wide: [26, -34, 20], tall: [34, 12, 18], turn: [40, 60, 30] },
  cooler: { wide: [50, 6, 20], tall: [-44, 12, 18], turn: [16, -70, -14] },
  ram: { wide: [36, -30, 20], tall: [40, 6, 18], turn: [-24, 50, 20] },
  storage: { wide: [44, -30, 20], tall: [42, 6, 18], turn: [30, 70, -18] },
  gpu: { wide: [60, 8, 22], tall: [-60, 8, 20], turn: [-20, 60, 16] },
  psu: { wide: [48, -40, 22], tall: [48, 12, 20], turn: [24, -80, 12] },
  glass: { wide: [70, 0, 26], tall: [60, 0, 22], turn: [0, -56, 0] }
};
/** Las que se apoyan en el piso entran un poco altas, para librar el marco, y bajan a su lugar. */
const onFloor = (part: LoosePart) => part === "psu" || part === "storage";
const LIFT = 1.4;

type Route = { point: (amount: number) => { at: Vec; free: number } };
const routes = new Map<string, Route>();
/** Curva hasta quedar alineada y luego una recta hacia adentro, recorridas como un solo camino. */
function routeOf(part: LoosePart, wide: boolean): Route {
  const key = `${part}${wide}`;
  const known = routes.get(key);
  if (known) return known;
  const home = homes[part], { wide: fromWide, tall } = entrances[part], from = wide ? fromWide : tall;
  const lift = onFloor(part) ? LIFT : 0;
  const reach = Math.max(home[2] + 5, OPENING + 1.2 - bounds[part][0][2]);
  const aligned: Vec = [home[0], home[1] - lift, reach];
  const start: Vec = [aligned[0] + from[0], aligned[1] + from[1], reach + from[2]];
  const curve: Vec[] = [start, [mix(start[0], aligned[0], 0.35), start[1] - 9, start[2] + 4], [aligned[0], aligned[1], reach + 14], aligned];
  const bezier = (t: number): Vec => [0, 1, 2].map(axis => (1 - t) ** 3 * curve[0][axis] + 3 * (1 - t) ** 2 * t * curve[1][axis] + 3 * (1 - t) * t * t * curve[2][axis] + t ** 3 * curve[3][axis]) as unknown as Vec;
  const points = Array.from({ length: 49 }, (_, index) => bezier(index / 48));
  points.push([home[0], home[1] - lift, home[2]]);
  if (lift) points.push(home);
  const lengths = points.reduce<number[]>((all, point, index) => [...all, index ? all[index - 1] + Math.hypot(...point.map((value, axis) => value - points[index - 1][axis])) : 0], []);
  const total = lengths[lengths.length - 1], outside = lengths[48];
  const route: Route = {
    point: amount => {
      const distance = clamp(amount) * total;
      const next = Math.max(1, lengths.findIndex(length => length >= distance - 1e-9));
      const share = clamp((distance - lengths[next - 1]) / (lengths[next] - lengths[next - 1] || 1));
      return { at: points[next].map((value, axis) => mix(points[next - 1][axis], value, share)) as unknown as Vec, free: clamp(1 - distance / (outside * 0.92)) };
    }
  };
  routes.set(key, route);
  return route;
}

/** Dos saltitos, el segundo más corto. */
const bounce = (q: number) => { const hop = (x: number) => 4 * x * (1 - x); return q <= 0 || q >= 1 ? 0 : q < 0.62 ? hop(q / 0.62) : 0.28 * hop((q - 0.62) / 0.38); };

type Shot = { look: Vec; scale: number; rx: number; ry: number };
const center = (part: LoosePart): Vec => homes[part].map((value, axis) => value + (bounds[part][0][axis] + bounds[part][1][axis]) / 2) as unknown as Vec;
const shot = (look: Vec, wide: number, tall: number, rx: number, ry: number, big: boolean): Shot => ({ look, scale: big ? wide : tall, rx, ry });
const middle: Vec = [0, -25, 0];
const toward = (part: LoosePart, amount: number): Vec => center(part).map((value, axis) => mix(middle[axis], value, amount)) as unknown as Vec;
/** Encuadres: el gabinete, uno por pieza y la torre terminada. */
const shotsOf = (big: boolean): Shot[] => [
  shot(middle, 1.02, 0.62, -12, -34, big),
  shot(toward("board", 0.6), 1.2, 0.74, -10, -24, big),
  shot(toward("cpu", 0.95), 1.9, 1.16, -8, -20, big),
  shot(toward("cooler", 0.9), 1.62, 1, -14, -36, big),
  shot(toward("ram", 0.7), 1.48, 1.02, -12, -24, big),
  shot(toward("storage", 0.6), 1.36, 0.94, -16, -32, big),
  shot(toward("gpu", 0.85), 1.36, 0.78, -14, -22, big),
  shot(toward("psu", 0.85), 1.5, 0.94, -18, -34, big),
  shot(middle, 1.06, 0.64, -11, -20, big),
  shot(middle, 1, 1, -13, -29, big)
];
const shots = { wide: shotsOf(true), tall: shotsOf(false) };

/** Coloca la cámara para que el punto que mira quede en `target` de la pantalla (perspectiva de 190em). */
function aim({ look: [x, y, z], scale, rx, ry }: Shot, target: readonly [number, number]): Camera {
  const [a, b] = [(rx * Math.PI) / 180, (ry * Math.PI) / 180];
  const turnedX = x * Math.cos(b) + z * Math.sin(b), depth = -x * Math.sin(b) + z * Math.cos(b);
  const turnedY = y * Math.cos(a) - depth * Math.sin(a), near = y * Math.sin(a) + depth * Math.cos(a);
  const zoom = 190 / (190 - near);
  return { x: target[0] / zoom - turnedX * scale, y: target[1] / zoom - turnedY * scale, scale, rx, ry };
}

export type FlyingPart = { at: Vec; turn: Vec; show: boolean };

/** Encuadre final: en celular la torre se acomoda en el hueco que dejan el título y las opciones. */
export type Finale = { y: number; scale: number };

export function sampleBuild(progress: number, wide: boolean, enter = 1, finale: Finale = wide ? { y: 0, scale: 0.98 } : { y: -12, scale: 0.56 }) {
  const p = clamp(progress);
  const parts = {} as Record<LoosePart, FlyingPart>;
  let flash: { part: LoosePart; amount: number } | null = null;
  looseParts.forEach((part, index) => {
    const begin = beginOf(index), fly = ramp(p, begin + STEP * FLY[0], contactOf(index));
    // Llega con algo de velocidad: por eso se siente que encaja y no que se detiene.
    const amount = mix(ease(fly, 0, 1), fly, 0.45);
    const { at, free } = routeOf(part, wide).point(amount);
    const hop = bounce(ramp(p, contactOf(index), contactOf(index) + STEP * BOUNCE)) * 1.1;
    const turn = entrances[part].turn.map(value => value * free * free) as unknown as Vec;
    parts[part] = { at: onFloor(part) ? [at[0], at[1] - hop, at[2]] : [at[0], at[1], at[2] + hop], turn, show: fly > 0 };
    const glow = ramp(p, contactOf(index) - STEP * 0.01, contactOf(index) + STEP * 0.28);
    if (glow > 0 && glow < 1) flash = { part, amount: glow };
  });

  const list = shots[wide ? "wide" : "tall"];
  const view = (read: (shot: Shot) => number) => track(p, [0.03, read(list[0])],
    ...looseParts.flatMap((_, index) => [[beginOf(index) - STEP * 0.06, read(list[index])], [beginOf(index) + STEP * 0.42, read(list[index + 1])]] as [number, number][]),
    [LIGHTS_ON + 0.005, read(list[8])], [CHOOSER + 0.03, read(list[9])]);
  const arrive = ease(enter, 0.05, 1);
  const frame: Shot = {
    look: [view(s => s.look[0]), view(s => s.look[1]), view(s => s.look[2])], scale: view(s => (s === list[9] ? finale.scale : s.scale)), rx: view(s => s.rx),
    // El gabinete vacío entra de frente, mostrando sus ventiladores, y gira hasta abrir su costado.
    ry: view(s => s.ry) - (1 - arrive) * 34 - (1 - ease(p, 0, START * 0.85)) * 18
  };
  const finish = ease(p, LIGHTS_ON, CHOOSER + 0.03);
  return {
    camera: aim(frame, [0, finale.y * finish]),
    parts,
    flash: flash as { part: LoosePart; amount: number } | null,
    fans: p >= FANS_ON,
    lights: p >= LIGHTS_ON,
    glow: 0.35 + 0.65 * ramp(p, LIGHTS_ON, LIGHTS_ON + 0.03)
  };
}

/** 0: presentación, 1: gabinete, 2 a 9: piezas, 10: elegir el uso. */
const CAPTIONS = [0.035, ...looseParts.map((_, index) => beginOf(index) + STEP * 0.04), CHOOSER];
export const captionAt = (progress: number) => CAPTIONS.filter(change => progress >= change).length;
/** Dónde detenerse para ver cada una de las nueve partes. */
export const holds = [0.065, ...looseParts.map((_, index) => beginOf(index) + STEP * HOLD)];
