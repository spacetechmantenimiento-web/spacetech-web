/**
 * Coreografía de la película: función pura del scroll (0 a 1) a posiciones.
 * No toca el DOM, por eso scripts/test-launch.mjs la puede probar.
 *
 * Un solo objeto: las mismas cuatro piezas vuelan, giran y al darse la vuelta son los
 * módulos del plano; el plano se separa en capas, se arma y se vuelve la laptop.
 * Las medidas están en em del objeto, con el origen en su centro.
 */
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const smooth = (t: number) => t * t * (3 - 2 * t);
const ramp = (p: number, from: number, to: number) => clamp((p - from) / (to - from));
const ease = (p: number, from: number, to: number) => smooth(ramp(p, from, to));

/** Valor entre fotogramas clave: [avance, valor]. */
function track(p: number, ...keys: readonly (readonly [number, number])[]) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let index = 1; index < keys.length; index++) {
    const [end, value] = keys[index];
    const [start, before] = keys[index - 1];
    if (p <= end) return mix(before, value, ease(p, start, end));
  }
  return keys[keys.length - 1][1];
}

/** Desde aquí la luz del visor ya cubrió la pantalla. */
export const INSIDE = 0.285;
/** Momento en que cada paso se ve completo (también lo usa la versión sin movimiento). */
export const HOLDS = [0.335, 0.54, 0.69, 1] as const;
const STEP_CHANGES = [0.405, 0.58, 0.762] as const;
const CAPTIONS = [[0.265, 0.385], [0.45, 0.56], [0.595, 0.742], [0.777, 2]] as const;
const CAPTION_FADE = 0.02;
/** Orden de despegue: primero lo que está más cerca, para que ninguna pieza atraviese a otra. */
const takeoff = { pedidos: 0, clientes: 1, cotizaciones: 2, inventario: 3 } as const;
const FLIGHT = 0.08;

export const pieceIds = ["pedidos", "inventario", "clientes", "cotizaciones"] as const;
export type PieceId = (typeof pieceIds)[number];
export type Layout = { wide: boolean; /** em libres de sobra en vertical (solo composición vertical). */ spread: number };

type Start = { x: number; y: number; z: number; rx: number; ry: number; rz: number; scale: number; height: number; float: number };
type Place = { plan: [number, number]; build: [number, number]; publish: [number, number] };

function layoutOf({ wide, spread: g }: Layout) {
  if (wide) return {
    module: { w: 35.75, h: 17.95 },
    start: {
      pedidos: { x: 36.5, y: 2.5, z: 14, rx: 3, ry: -15, rz: 5, scale: 1, height: 45, float: 1.6 },
      inventario: { x: 17.5, y: -11.3, z: 0, rx: 7, ry: -13, rz: 4, scale: 1, height: 35.5, float: 0.5 },
      clientes: { x: -8, y: 7, z: 9, rx: 17, ry: 0, rz: -4, scale: 1, height: 32, float: 1.1 },
      cotizaciones: { x: -37.5, y: -7, z: 1, rx: 0, ry: 18, rz: -8, scale: 1, height: 40, float: 0.7 }
    } satisfies Record<PieceId, Start>,
    place: {
      pedidos: { plan: [18.625, 13.025], build: [18.625, 13.025], publish: [18.625, 13.025] },
      inventario: { plan: [18.625, -6.425], build: [18.625, -6.425], publish: [18.625, -6.425] },
      clientes: { plan: [-18.625, 13.025], build: [-18.625, 13.025], publish: [-18.625, 13.025] },
      cotizaciones: { plan: [-18.625, -6.425], build: [-18.625, -6.425], publish: [-18.625, -6.425] }
    } satisfies Record<PieceId, Place>,
    plan: { w: 88, h: 55, y: -3.4, scale: 0.94, rx: 52, rz: -30 },
    build: { w: 76, h: 47, y: -3, scale: 0.84, rx: 56, rz: -30, gap: 16 },
    publish: { x: 0.7, y: -0.2, h: 47, scale: 0.87, bezel: 1.5 },
    phone: { from: [6, -0.2], over: [49, 4], to: [44, 4.1] },
    host: { from: -96, x: -47, y: -0.6 },
    toastY: 0
  };
  return {
    module: { w: 31, h: 15 },
    start: {
      pedidos: { x: -6, y: -0.4, z: 3, rx: 0, ry: 8, rz: -4, scale: 0.8, height: 45, float: 0.9 },
      inventario: { x: 1.2, y: -9.4 - g * 0.24, z: -5, rx: 0, ry: -8, rz: 4, scale: 0.78, height: 35.5, float: 0.3 },
      clientes: { x: 1.5, y: 11.4 + g * 0.38, z: 12, rx: 10, ry: 0, rz: -3, scale: 0.6, height: 32, float: 0.6 },
      cotizaciones: { x: -44, y: -18, z: 0, rx: 0, ry: 18, rz: -8, scale: 0.6, height: 40, float: 0 }
    } satisfies Record<PieceId, Start>,
    place: {
      pedidos: { plan: [0, 0], build: [0, 11.05], publish: [0, 2.8] },
      inventario: { plan: [0, -16.5], build: [0, -5.45], publish: [0, 2.8] },
      clientes: { plan: [0, 16.5], build: [0, 11.05], publish: [0, 2.8] },
      cotizaciones: { plan: [0, 16.5], build: [0, 11.05], publish: [0, 2.8] }
    } satisfies Record<PieceId, Place>,
    plan: { w: 37, h: 53, y: -1.6 + clamp(g / 8) * 1.6, scale: 0.8 + 0.08 * clamp(g / 8), rx: 38, rz: -10 },
    build: { w: 34, h: 40.1, y: -1.6 + clamp(g / 8) * 1.6, scale: 0.85, rx: 52, rz: -14, gap: 14 + clamp(g / 8) * 2 },
    publish: { x: 0, y: -12 - g * 0.41, h: 23.6, scale: 0.9, bezel: 1.1 },
    phone: { from: [42, 7.2 + g * 0.48], over: [42, 7.2 + g * 0.48], to: [7.75, 7.2 + g * 0.48] },
    host: { from: -34, x: -10.75, y: 8.8 + g * 0.47 },
    /** Con espacio de sobra, el aviso va entre la laptop y el celular; si no, sobre la laptop. */
    toastY: g > 9 ? 0 : -17.6
  };
}

export function sampleFilm(progress: number, layout: Layout) {
  const p = clamp(progress);
  const place = layoutOf(layout);
  const { plan, build, publish, module, phone } = place;

  const screenZ = track(p, [0.57, 0], [0.665, build.gap], [0.712, build.gap + 0.8], [0.775, 0]);
  const paint = ramp(p, 0.575, 0.648);
  const float = track(p, [0.565, 4.4], [0.635, layout.wide ? 0.15 : 0.5]);
  const phoneOut = ease(p, 0.83, 0.88);
  const phoneIn = layout.wide ? ease(p, 0.88, 0.905) : ease(p, 0.83, 0.905);

  const pieces = pieceIds.map(id => {
    const from = place.start[id];
    const spot = place.place[id];
    const begin = 0.385 + (layout.wide ? takeoff[id] * 0.017 : Math.min(takeoff[id], 2) * 0.025);
    const flight = ease(p, begin, begin + FLIGHT);
    const drift = track(p, [INSIDE - 0.02, from.float], [0.4, -from.float]);
    const x = track(p, [begin, from.x], [begin + FLIGHT, spot.plan[0]], [0.57, spot.plan[0]], [0.64, spot.build[0]], [0.765, spot.build[0]], [0.83, spot.publish[0]]);
    const y = track(p, [begin, from.y], [begin + FLIGHT, spot.plan[1]], [0.57, spot.plan[1]], [0.64, spot.build[1]], [0.765, spot.build[1]], [0.83, spot.publish[1]]);
    // En celular, los módulos que no caben se guardan debajo de "Inventario".
    const tucks = !layout.wide && (id === "clientes" || id === "cotizaciones") ? ease(p, 0.565, 0.59) : !layout.wide && id === "pedidos" ? ease(p, 0.75, 0.77) : 0;
    return {
      id, x,
      y: y + drift * (1 - flight),
      z: mix(from.z, 4.4, flight) + Math.sin(Math.PI * flight) * 14 + (p > 0.565 ? screenZ + float - 4.4 : 0) - tucks * 0.35,
      rx: from.rx * (1 - flight),
      ry: mix(from.ry, from.ry > 0 ? 180 : -180, flight),
      rz: from.rz * (1 - flight),
      /** La pieza llega al canto con la altura del módulo: ahí se da la vuelta sin saltos. */
      front: mix(from.scale, module.h / from.height, clamp(flight * 1.8)),
      frontVisible: flight < 0.75 && (layout.wide || id !== "cotizaciones"),
      backVisible: flight > 0.25 && (layout.wide || id !== "cotizaciones") && !(tucks === 1 && p > (id === "pedidos" ? 0.83 : 0.64)),
      thick: ease(flight, 0.6, 1) * (1 - ease(p, 0.58, 0.635)),
      paint: clamp((mix(-plan.w / 2 - 1, plan.w / 2 + 1, paint) - (spot.plan[0] - module.w / 2)) / module.w)
    };
  });

  return {
    /** Afuera: salida del texto, viaje de Astro, barrido de luz y cruce. */
    copy: ease(p, 0.012, 0.075),
    fly: ease(p, 0.03, 0.15),
    sweep: ramp(p, 0.135, 0.205),
    flood: ease(p, 0.19, INSIDE),
    hud: ease(p, 0.26, INSIDE),

    rig: {
      x: track(p, [0.77, 0], [0.85, publish.x]),
      y: track(p, [0.385, 0], [0.44, layout.wide ? 5 : 3], [0.51, plan.y], [0.565, plan.y], [0.665, build.y], [0.77, build.y], [0.85, publish.y]),
      scale: track(p, [0.385, 1], [0.5, plan.scale], [0.565, plan.scale], [0.665, build.scale], [0.77, build.scale], [0.85, publish.scale]),
      rx: track(p, [0.385, 0], [0.5, plan.rx], [0.565, plan.rx - 1], [0.665, build.rx], [0.755, build.rx], [0.85, 0]),
      rz: track(p, [0.385, 0], [0.5, plan.rz], [0.565, plan.rz + 2], [0.665, build.rz], [0.755, build.rz + 2], [0.85, 0])
    },
    pieces,
    plate: {
      visible: p > 0.385,
      w: track(p, [0.57, plan.w], [0.64, build.w]),
      h: track(p, [0.57, plan.h], [0.64, build.h], [0.765, build.h], [0.83, publish.h]),
      x: 0,
      y: track(p, [0.385, 100], [0.475, 0]),
      z: track(p, [0.385, -20], [0.465, 0]),
      thick: track(p, [0.57, 0.22], [0.64, 0.42], [0.715, 0.42], [0.775, 0.22]),
      open: p > 0.565 && p < 0.78
    },
    layers: { screen: screenZ, flow: -1, data: track(p, [0.57, -2], [0.665, -build.gap - 1], [0.712, -build.gap - 1.8], [0.775, -2]) },
    paint,
    draw: ramp(p, 0.455, 0.53),
    callouts: track(p, [0.495, 0], [0.52, 1], [0.558, 1], [0.575, 0]),
    names: track(p, [0.635, 0], [0.665, 1], [0.712, 1], [0.732, 0]),
    /** El panel crece un marco, abre su teclado y ya es una laptop. */
    lid: track(p, [0.79, -0.6], [0.855, publish.bezel]),
    lidVisible: p > 0.785,
    deck: ease(p, 0.835, 0.88),
    phone: {
      visible: p > 0.83,
      x: mix(mix(phone.from[0], phone.over[0], phoneOut), phone.to[0], phoneIn),
      y: mix(mix(phone.from[1], phone.over[1], phoneOut), phone.to[1], phoneIn),
      z: layout.wide ? mix(-12, 6, ease(p, 0.872, 0.9)) : 6
    },
    host: { visible: p > 0.83, z: layout.wide ? -4 : 3, x: track(p, [0.83, place.host.from], [0.915, place.host.x]), y: place.host.y },
    press: track(p, [0.912, 0], [0.924, 1], [0.936, 0]),
    toastY: place.toastY,
    toast: ease(p, 0.924, 0.947),
    sold: ease(p, 0.932, 0.958),
    lift: ease(p, 0.965, 1)
  };
}
export type Film = ReturnType<typeof sampleFilm>;

/** Posición de cada texto: 1 = espera abajo, 0 = visible, -1 = ya salió por arriba. */
export function sampleCaptions(progress: number) {
  const p = clamp(progress);
  return CAPTIONS.map(([from, to]) =>
    p < from + CAPTION_FADE ? 1 - ease(p, from, from + CAPTION_FADE) : -ease(p, to, to + CAPTION_FADE));
}
export const stepAt = (progress: number) => STEP_CHANGES.filter(change => progress >= change).length;

export function sceneAt(progress: number) {
  if (progress < 0.075) return "portada";
  if (progress < INSIDE) return "cruce";
  return progress < 0.985 ? "dentro" : "final";
}

/** Contorno del cristal del visor alrededor de su centro, en anchos de Astro (medido sobre astro-frente.webp). */
export const VISOR = { x: 0.499, y: 0.187, rx: 0.284, ry: 0.225 };
/** Cuánto más se amplía Astro durante el cruce. Poco a propósito: así nunca se ve borroso. */
export const ASTRO_ZOOM = 1.18;

export type Screen = { width: number; height: number; /** alto que hay que cubrir, con la barra del navegador */ cover: number; wide: boolean };

export function crossingOf({ width, height, cover, wide }: Screen, flood: number) {
  const astro = Math.min(763, wide ? 70 * Math.min(width * 0.00694, height * 0.01111) : Math.min(width * 1.18, height * 0.7));
  const reachY = Math.max(height / 2, cover - height / 2);
  const needed = 1.3 * Math.hypot(width / 2 / (astro * VISOR.rx), reachY / (astro * VISOR.ry));
  return { astro, growth: Math.pow(Math.max(needed, ASTRO_ZOOM), flood), zoom: Math.pow(ASTRO_ZOOM, flood) };
}
