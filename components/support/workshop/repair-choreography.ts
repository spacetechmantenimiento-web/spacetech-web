import { clamp, ease, mix, ramp, track } from "../../home/film/timing";
import { above, closed, inside, laptopPose, type Camera, type LaptopScene, type Vec } from "./poses";

/**
 * Coreografía de "Del síntoma a la solución": función pura del scroll (0 a 1) a posiciones.
 * Una sola laptop: se separa en capas, se queda abierta con la propuesta, recibe sus piezas y se cierra.
 */
export const repairSteps: { scene: LaptopScene; name: string; text: string; hold: number }[] = [
  { scene: "revisamos", name: "Revisamos", text: "Primero entendemos la falla.", hold: 0.17 },
  { scene: "proponemos", name: "Te proponemos", text: "Sabes qué haremos antes de autorizarlo.", hold: 0.41 },
  { scene: "reparamos", name: "Reparamos", text: "Intervenimos solo lo acordado.", hold: 0.595 },
  { scene: "verificamos", name: "Verificamos", text: "La probamos y te explicamos lo que hicimos.", hold: 0.97 }
];
const CAPTIONS = [[-1, 0.25], [0.31, 0.485], [0.525, 0.755], [0.805, 2]] as const;
const STEP_CHANGES = [0.28, 0.505, 0.78] as const;
/** Las etiquetas solo salen con las piezas quietas. */
const TAGS = [[0.115, 0.225], [0.365, 0.47], [0.56, 0.63], [2, 2]] as const;

export type FilmPart = { at: Vec; turn: Vec; show: boolean; lit: boolean; dim: boolean };
const between = (from: Vec, to: Vec, amount: number): Vec => [mix(from[0], to[0], amount), mix(from[1], to[1], amount), mix(from[2], to[2], amount)];
const flat: Vec = [0, 0, 0];

export function sampleRepair(progress: number, wide: boolean, enter = 1) {
  const p = clamp(progress);
  const cameras = repairSteps.map(({ scene }) => laptopPose(scene, wide).camera);
  const view = (key: keyof Camera) => track(p, [0.23, cameras[0][key]], [0.34, cameras[1][key]], [0.475, cameras[1][key]], [0.54, cameras[2][key]], [0.75, cameras[2][key]], [0.875, cameras[3][key]]);

  /** Capas: 1 separadas, 0 juntas. */
  const apart = ease(p, 0, 0.11) * (1 - ease(p, 0.23, 0.33));
  const opened = ease(p, 0.22, 0.34) * (1 - ease(p, 0.755, 0.87));
  const deckGone = ease(p, 0.225, 0.32) * (1 - ease(p, 0.765, 0.88));
  const deckY = closed.deck.at[1] - 33 * Math.max(apart, ease(p, 0, 0.11) * (1 - ease(p, 0.8, 0.88))) - (wide ? 70 : 90) * deckGone;
  /** Las piezas aparecen cuando el teclado ya les dejó espacio. */
  const insideShown = deckY < closed.deck.at[1] - 4.2;

  const parts: Record<string, FilmPart> = {};
  for (const [name, { at, turn = flat }] of Object.entries(closed)) parts[name] = { at, turn, show: true, lit: false, dim: false };
  for (const name of inside) parts[name] = { ...parts[name], at: [closed[name].at[0], closed[name].at[1] - 12 * apart, closed[name].at[2]], show: insideShown, dim: p > 0.315 && p < 0.49 };
  const lift = (name: string, amount: number, to: Vec, turn: Vec = flat) => {
    parts[name] = { ...parts[name], at: between(parts[name].at, to, amount), turn: between(flat, turn, amount), lit: amount > 0.5, dim: false };
  };

  const shown = ease(p, 0.27, 0.355);
  const ssdOut = ease(p, 0.475, 0.515), ssdIn = ease(p, 0.518, 0.556);
  const ssdSide = track(p, [0.475, 0], [0.53, wide ? 9 : 5], [0.63, wide ? 9 : 5], [0.665, 0]);
  // La pieza anterior sale por la derecha y por ahí mismo llega la nueva.
  const ssdAway = (p < 0.5165 ? ssdOut : 1 - ssdIn) * (wide ? 62 : 74);
  lift("ssd", shown * (1 - ease(p, 0.655, 0.685)), above("ssd", 6, [ssdSide + ssdAway, 0, 0]));
  const tilt = ease(p, 0.49, 0.54) * (1 - ease(p, 0.67, 0.705));
  lift("ram2", shown * (1 - ease(p, 0.675, 0.71)), above("ram2", 6 - tilt, [0, 0, 1 + tilt]), [-28 * tilt, 0, 0]);
  lift("fan", shown * (1 - ease(p, 0.7, 0.735)), above("fan", 6));

  const lidRest: Vec = [0, closed.lid.at[1] - 33 * apart, closed.lid.at[2]];
  const lid = between(lidRest, [0, -0.9, -19.6], opened);

  return {
    camera: { x: view("x"), y: view("y") + (1 - ease(enter, 0.1, 1)) * (wide ? -8 : -6), scale: view("scale"), rx: view("rx"), ry: view("ry") } as Camera,
    parts,
    lid: { at: lid, turn: mix(14, 16, opened) },
    deck: { y: deckY, shown: 1 - ramp(deckGone, 0.35, 0.85) },
    /** El haz baja por las capas y vuelve a subir hasta quedar sobre las piezas. */
    beam: { y: track(p, [0.095, -52], [0.165, 3], [0.215, -25]), shown: ramp(p, 0.095, 0.11) * (1 - ramp(p, 0.222, 0.25)) },
    proposal: ramp(p, 0.3, 0.335) * (1 - ramp(p, 0.475, 0.5)),
    press: track(p, [0.452, 0], [0.464, 1], [0.476, 0]),
    verified: ramp(p, 0.87, 0.9),
    spin: ease(p, 0.5, 0.72) * 1440,
    dust: ramp(p, 0.52, 0.66),
    astro: { shown: 1 - ramp(p, 0.225, 0.275), x: -ease(p, 0.225, 0.29) * 40 },
    tags: TAGS.map(([from, to]) => p >= from && p < to)
  };
}

/** 1 = espera abajo, 0 = se lee, -1 = ya salió. */
export const repairCaptions = (progress: number) => CAPTIONS.map(([from, to]) => (progress < from ? 1 : progress < to ? 0 : -1));
export const repairStepAt = (progress: number) => STEP_CHANGES.filter(change => progress >= change).length;
