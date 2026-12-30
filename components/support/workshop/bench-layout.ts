import { project, type Camera, type Vec } from "./poses";
import type { Tool } from "./tools";

/** La mesa vista en computadora y en celular. Medidas en em, con el origen en el centro del tapete. */
export const views = ["wide", "tall"] as const;
export type View = (typeof views)[number];
export type Spot = { at: Vec; turn: number; size?: number };

export const cameras: Record<View, Camera> = {
  wide: { x: 0, y: 0, scale: 0.65, rx: -34, ry: -18 },
  tall: { x: 0, y: 0, scale: 0.47, rx: -42, ry: -10 }
};
export const mat: Record<View, readonly [width: number, depth: number]> = { wide: [104, 62], tall: [77, 82] };
export const laptopSpot: Record<View, Spot> = { wide: { at: [-10, -0.6, -9], turn: 0 }, tall: { at: [-7, -0.6, -10.5], turn: 0, size: 0.77 } };

/** Dónde está cada herramienta y cuánto ocupa (ancho y fondo; la lámpara se mide de pie). */
export const spots: Record<Tool, { size: readonly [number, number]; wide: Spot; tall: Spot }> = {
  lampara: { size: [27, 38], wide: { at: [-47, 0, -9], turn: 18 }, tall: { at: [-33, 0, 0], turn: 10 } },
  destornillador: { size: [30, 7], wide: { at: [-25, -1.2, 25], turn: 7 }, tall: { at: [-15, -1.2, 19.5], turn: 8 } },
  pinzas: { size: [25, 6], wide: { at: [4, -0.8, 23], turn: -8 }, tall: { at: [20, -0.8, 10.6], turn: -8 } },
  pasta: { size: [25, 8], wide: { at: [32, -1.2, 23.5], turn: 10 }, tall: { at: [19, -1.2, 21.8], turn: 9 } },
  tornillos: { size: [21, 13], wide: { at: [38, -0.6, -13], turn: -4 }, tall: { at: [-18.5, -0.6, 32.5], turn: 4 } },
  ram: { size: [17, 7], wide: { at: [37, -1.2, 2.5], turn: -10 }, tall: { at: [4, -1.2, 32], turn: -8 } },
  ssd: { size: [17, 5.5], wide: { at: [39, -1.2, 12], turn: 6 }, tall: { at: [25, -1.2, 32], turn: 6 } }
};

/** Centro del ventilador en la mesa: de ahí sale la línea guía. */
export function fanAt(view: View): Vec {
  const { at, size = 1 } = laptopSpot[view];
  return [at[0] - 20.6 * size, at[1] - 5.2 * size, at[2] - 6.4 * size];
}

/** Dónde se lee el dato de una herramienta: encima de ella y sin salirse de la pantalla. */
export function tipAt(id: Tool, view: View) {
  const { at } = spots[id][view];
  const spot = project([at[0] + (id === "lampara" ? 12 : 0), id === "lampara" ? (view === "wide" ? -38 : -31) : -7, at[2]], cameras[view]);
  const limit = view === "wide" ? 32 : 7;
  return { x: Math.max(-limit, Math.min(limit, spot.x)), y: spot.y };
}
