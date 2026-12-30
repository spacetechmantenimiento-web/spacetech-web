import { clamp, ease, mix, ramp, track } from "../film/timing";

/**
 * Coreografía de "Una pantalla, cuatro soluciones": función pura del scroll (0 a 1) a posiciones.
 *
 * Un solo equipo: el monitor cobra, la cámara entra y su pantalla se vuelve página; la página
 * regresa al cristal y se separa en capas; las capas y el monitor se dan la vuelta y son los
 * cuatro pasos de la automatización. Medidas en em, con el origen en el centro del escritorio.
 */
export type Point = readonly [x: number, y: number, z: number];
type Camera = { x: number; y: number; scale: number; rx: number; ry: number };

export const layerIds = ["taller", "consultorio", "restaurante"] as const;
export const nodeIds = ["pedido", "cotizacion", "aviso", "inventario"] as const;

const wideStage = {
  size: { lift: 7.5, mw: 66, mh: 42, bezel: 1.3, layerW: 46.66, layerH: 29, cardH: 23 },
  camera: {
    pos: { x: -3.6, y: 20, scale: 0.87, rx: -17, ry: -25 },
    zoom: { x: -15, y: 38, scale: 1.4, rx: -2, ry: -5 },
    web: { x: -7, y: 26, scale: 1, rx: -7, ry: -19 },
    software: { x: 0, y: 21, scale: 0.84, rx: -14, ry: -30 },
    flow: { x: 0.4, y: 11, scale: 0.88, rx: -27, ry: -14 }
  } satisfies Record<string, Camera>,
  monitor: { pos: [-6, 0, -8], web: [-3, 0, -6], software: [14, 0, -20] } satisfies Record<string, Point>,
  computer: { at: [38.5, 0, -6] as Point, away: 62 },
  printer: { at: [-36, 0, 12] as Point, away: [0, 48, 34] as Point },
  phone: { behind: [14, -10, -13] as Point, over: [42.5, -5, -12] as Point, to: [41, -0.6, 15] as Point, small: 0.86 },
  layers: [[-19, -1, 22], [-5, -7, 8], [9, -13, -6]] as readonly Point[],
  nodes: [[-36.5, -4, 11], [-12.5, -4, -11], [12.5, -4, 11], [36.5, -4, -11]] as readonly Point[],
  /** Separación de cada bloque de la página respecto al cristal. */
  blocks: [2, 4.2, 3, 4.6, 6.2],
  deskAway: 0
};
const tallStage: typeof wideStage = {
  size: { lift: 16, mw: 35, mh: 24.5, bezel: 0.9, layerW: 29.25, layerH: 20, cardH: 10 },
  camera: {
    pos: { x: 0, y: 17.5, scale: 0.94, rx: -16, ry: -12 },
    zoom: { x: 0, y: 33, scale: 1.18, rx: -3, ry: -4 },
    web: { x: 0, y: 18, scale: 0.95, rx: -9, ry: -12 },
    software: { x: 0, y: 17, scale: 0.84, rx: -10, ry: -22 },
    flow: { x: 0, y: 23, scale: 0.95, rx: -6, ry: -12 }
  },
  monitor: { pos: [0, 0, -7], web: [-1, 0, -10], software: [-0.5, 0, -14] },
  computer: { at: [11.5, 0, 3], away: 30 },
  printer: { at: [-8.5, 0, 7], away: [0, 46, 20] },
  phone: { behind: [4, -17.2, -14], over: [7, -1, -14], to: [9, -0.4, 8], small: 0.76 },
  // En celular solo se ven dos negocios: el consultorio espera justo detrás del restaurante.
  layers: [[3, -1, 13], [1, -11.5, -0.9], [1, -11.5, 0]],
  nodes: [[-2, -38.9, 0], [2, -26.6, 0], [-2, -14.3, 0], [2, -2, 0]],
  blocks: [1.4, 3, 0, 0, 0],
  deskAway: 52
};
export const stageOf = (wide: boolean) => (wide ? wideStage : tallStage);

const CAPTIONS = [[-1, 0.235], [0.4, 0.505], [0.645, 0.765], [0.885, 2]] as const;
const STEP_CHANGES = [0.3, 0.56, 0.82] as const;
const FLIGHT = 0.07;

/* ---------- El cable: tres curvas medidas por su longitud para que el pulso vaya parejo ---------- */
const curves = [
  [[155, 310], [290, 310], [260, 90], [395, 90]],
  [[395, 90], [530, 90], [510, 310], [645, 310]],
  [[645, 310], [780, 310], [750, 90], [885, 90]]
] as const;
const bezier = (points: (typeof curves)[number], t: number) => [0, 1].map(axis =>
  (1 - t) ** 3 * points[0][axis] + 3 * (1 - t) ** 2 * t * points[1][axis] + 3 * (1 - t) * t * t * points[2][axis] + t ** 3 * points[3][axis]);
const cable = curves.flatMap((curve, index) => Array.from({ length: index ? 40 : 41 }, (_, step) => bezier(curve, (step + (index ? 1 : 0)) / 40)));
const lengths = cable.reduce<number[]>((all, [x, y], index) => [...all, index ? all[index - 1] + Math.hypot(x - cable[index - 1][0], y - cable[index - 1][1]) : 0], []);
export function cablePoint(amount: number) {
  const target = clamp(amount) * lengths[lengths.length - 1];
  const next = Math.max(1, lengths.findIndex(length => length >= target));
  const part = (target - lengths[next - 1]) / (lengths[next] - lengths[next - 1] || 1);
  return { x: mix(cable[next - 1][0], cable[next][0], part), y: mix(cable[next - 1][1], cable[next][1], part) };
}

const between = (from: Point, to: Point, amount: number) => ({ x: mix(from[0], to[0], amount), y: mix(from[1], to[1], amount), z: mix(from[2], to[2], amount) });

/** `enter`: cuánto ha subido la escena antes de quedar fija (0 a 1). */
export function sampleSolutions(progress: number, wide: boolean, enter = 1) {
  const p = clamp(progress);
  const e = ease(enter, 0.1, 1);
  /** El equipo llega temprano: al terminar la película ya hay algo que ver. */
  const arrive = ease(enter, 0, 0.55);
  const place = stageOf(wide);
  const { size, camera, monitor, computer, printer, phone } = place;
  const view = (key: keyof Camera) => track(p, [0.235, camera.pos[key]], [0.312, camera.zoom[key]], [0.345, camera.zoom[key]], [0.415, camera.web[key]],
    [0.505, camera.web[key]], [0.625, camera.software[key]], [0.765, camera.software[key]], [0.885, camera.flow[key]]);
  const monitorAt = (axis: 0 | 2) => track(p, [0.235, monitor.pos[axis]], [0.33, monitor.web[axis]], [0.505, monitor.web[axis]], [0.61, monitor.software[axis]]);

  const leaving = ease(p, 0.235, 0.305);
  const gone = clamp(leaving + 1 - arrive);
  const phoneOut = track(p, [0.378, 0], [0.41, 1], [0.528, 1], [0.552, 0]);
  const phoneIn = track(p, [0.402, 0], [0.436, 1], [0.505, 1], [0.534, 0]);
  const phoneAt = between(phone.behind, phone.over, phoneOut);

  /** Cuatro cuerpos que se dan la vuelta: tres capas y, al final, el propio monitor. */
  const inScreen = (index: number): Point => {
    const scale = (size.mw - size.bezel * 2) / size.layerW;
    return [monitorAt(0), -(size.lift + size.mh / 2) + size.layerH * scale / 2, monitorAt(2) + 0.9 - index * 0.25];
  };
  const bodies = nodeIds.map((id, index) => {
    const isMonitor = index === 3;
    const begin = 0.77 + index * 0.015;
    const flip = ease(p, begin, begin + FLIGHT);
    const detach = isMonitor ? 1 : ease(p, 0.565 + index * 0.015, 0.625 + index * 0.015);
    const rest = isMonitor ? { x: monitorAt(0), y: -size.lift, z: monitorAt(2) } : between(inScreen(index), place.layers[index], detach);
    const spot = between([rest.x, rest.y, rest.z], place.nodes[index], flip);
    const arc = Math.sin(Math.PI * flip);
    const height = isMonitor ? size.mh : size.layerH;
    return {
      id,
      x: spot.x,
      y: spot.y - arc * (wide ? 4 : 1.5),
      z: spot.z + arc * (wide ? 4 : 2),
      ry: flip * 180 - Math.sin(Math.PI * detach) * (isMonitor ? 0 : 30),
      /** Llega al canto con la altura de la tarjeta: ahí cambia de cara sin brincar. */
      scale: mix(mix(isMonitor ? 1 : (size.mw - size.bezel * 2) / size.layerW, 1, detach), size.cardH / height, clamp(flip * 2)),
      frontVisible: flip < 0.8 && (isMonitor || p > (index ? 0.566 : 0.535)),
      backVisible: flip > 0.2
    };
  });

  const flow = ramp(p, 0.89, 0.985);
  const sent = ramp(flow, 0, 1);
  return {
    camera: { x: view("x"), y: view("y") - (1 - e) * (wide ? 15 : 9), scale: view("scale"), rx: view("rx"), ry: view("ry") },
    desk: ease(p, 0.765, 0.85) * place.deskAway,
    stand: { x: monitorAt(0), y: ease(p, 0.765, 0.85) * place.deskAway, z: monitorAt(2), tall: 1 - ease(p, 0.805, 0.835) },
    computer: { x: computer.at[0] + (leaving + (1 - arrive)) * computer.away, y: 0, z: computer.at[2], visible: leaving < 1 },
    // Primero libra la orilla de la mesa y después baja; al llegar hace lo mismo al revés.
    printer: { x: printer.at[0] + printer.away[0] * gone, y: printer.away[1] * ramp(gone, 0.5, 1) ** 1.5, z: printer.at[2] + printer.away[2] * ramp(gone, 0, 0.55), visible: leaving < 1 },
    shadows: {
      monitor: 1 - ease(p, 0.58, 0.64),
      computer: clamp(1 - (leaving + 1 - arrive) * 2.5),
      printer: clamp(1 - (leaving + 1 - arrive) * 2.5),
      phone: phoneIn,
      stack: ease(p, 0.59, 0.64) * (1 - ease(p, 0.765, 0.81))
    },

    /** Punto de venta */
    power: ease(enter, 0.4, 0.75),
    press: track(p, [0.06, 0], [0.07, 1], [0.082, 0]),
    sold: ease(p, 0.074, 0.105),
    print: ramp(p, 0.082, 0.158),

    /** Sitio web */
    browser: ramp(p, 0.272, 0.315),
    blocks: place.blocks.map((z, index) => {
      const built = track(p, [0.312 + index * 0.016, 0], [0.352 + index * 0.016, 1], [0.505, 1], [0.533, 0]);
      return { z: 0.12 + z * built, built };
    }),
    blocksVisible: p > 0.312 && p < 0.566,
    phone: { x: mix(phoneAt.x, phone.to[0], phoneIn), y: mix(phoneAt.y, phone.to[1], phoneIn), z: mix(phoneAt.z, phone.to[2], phoneIn), scale: mix(phone.small, 1, phoneIn), visible: p > 0.378 && p < 0.552 },

    /** Software a medida: la primera capa entra con la misma pasada de luz. */
    reveal: ramp(p, 0.536, 0.565),
    blueprint: p >= 0.565,
    bodies,

    /** Automatización */
    pads: nodeIds.map((_, index) => ease(p, 0.855 + index * 0.008, 0.88 + index * 0.008)),
    cable: ease(p, 0.862, 0.89),
    flow: sent,
    active: p < 0.888 ? -1 : [0.33, 0.655, 0.995].filter(mark => sent >= mark).length,
    label: p > 0.86
  };
}
export type Solutions = ReturnType<typeof sampleSolutions>;

/** 1 = espera abajo, 0 = se lee, -1 = ya salió. Sin medios tonos: el cambio lo anima CSS. */
export const sampleCaptions = (progress: number) => CAPTIONS.map(([from, to]) => (progress < from ? 1 : progress < to ? 0 : -1));
export const stepAt = (progress: number) => STEP_CHANGES.filter(change => progress >= change).length;
