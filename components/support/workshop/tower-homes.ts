import type { Vec } from "./poses";

/**
 * Dónde descansa cada pieza dentro del gabinete. Medidas en em con el origen en el centro del piso:
 * 46 de ancho, 50 de alto y 22 de fondo. El costado abierto mira a +z.
 */
export const homes = {
  board: [-6.5, -16.5, -9.8], cpu: [-8, -36.8, -9.3], cooler: [-8.4, -31, -2.6], ram: [2.6, -30.6, -7.6],
  storage: [9.6, -1.1, 1], gpu: [-3.6, -13.4, 3], psu: [-12.4, -1.1, -1], glass: [0, 0, 11.3]
} as const satisfies Record<string, Vec>;
export type LoosePart = keyof typeof homes;
