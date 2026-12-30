import { crossingOf, sampleFilm, VISOR, type Film, type Layout, type Screen } from "./choreography";
import { visorShape } from "./visor-shape";

const em = (value: number) => `${value.toFixed(3)}em`;
const deg = (value: number) => `${value.toFixed(2)}deg`;
const move = (x: number, y: number, z: number) => `translate3d(${em(x)},${em(y)},${em(z)})`;

/** Escribe estilos solo cuando cambian. */
export function createWriter() {
  const written = new WeakMap<HTMLElement | SVGElement, Map<string, string>>();
  return (element: HTMLElement | SVGElement | null | undefined, name: string, value: string | number) => {
    if (!element) return;
    let styles = written.get(element);
    if (!styles) written.set(element, (styles = new Map()));
    const text = typeof value === "number" ? value.toFixed(4) : value;
    if (styles.get(name) === text) return;
    styles.set(name, text);
    element.style.setProperty(name, text);
  };
}
export type Writer = ReturnType<typeof createWriter>;

export function collectFilm(root: ParentNode) {
  const one = (name: string) => root.querySelector<HTMLElement>(`[data-film="${name}"]`);
  const parts = (scope: ParentNode | null | undefined, name: string) => Array.from(scope?.querySelectorAll<HTMLElement>(`[data-part="${name}"]`) ?? []);
  const plate = one("plate"), cylinders = one("cylinders"), blueprint = one("blueprint");
  return {
    object: one("object"), planBody: one("planBody"), planLabel: one("planLabel"), buildBody: one("buildBody"), world: one("world"), rig: one("rig"), plate, cylinders, blueprint,
    layers: (["screen", "flow", "data"] as const).map(name => ({ name, element: one(name), edges: parts(one(name), "edge") })),
    rings: parts(cylinders, "ring"), open: parts(plate, "open"), lines: Array.from(blueprint?.querySelectorAll<SVGElement>("path") ?? []),
    rolls: parts(root, "roll"), lid: one("lid"), deck: one("deck"), phone: one("phone"), host: one("host"), toast: one("toast"),
    callouts: Array.from(root.querySelectorAll<HTMLElement>('[data-film="callout"]')), names: Array.from(root.querySelectorAll<HTMLElement>('[data-film="name"]')),
    pieces: new Map(Array.from(root.querySelectorAll<HTMLElement>("[data-film-piece]")).map(element => [element.dataset.filmPiece ?? "", {
      element, front: parts(element, "front")[0], face: parts(element, "face")[0], wipe: parts(element, "wipe")[0], edges: parts(element, "edge")
    }] as const))
  };
}
export type FilmElements = ReturnType<typeof collectFilm>;

/** Mide el espacio del objeto. `spread`: em verticales que sobran en celular para separar las piezas. */
export function measureLayout(object: HTMLElement, height: number): Layout & { unit: number; anchor: number } {
  const wide = window.matchMedia("(min-width: 1100px)").matches;
  const unit = parseFloat(getComputedStyle(object).fontSize);
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return { wide, unit, anchor: object.offsetTop, spread: wide ? 0 : Math.min(14, Math.max(0, (height - 14.6 * rem) / unit - 47)) };
}

const show = (visible: boolean) => (visible ? "visible" : "hidden");

/** La caja avanza y su contenido retrocede: la pasada de luz solo mueve capas. */
function wipe(write: Writer, element: HTMLElement | null | undefined, amount: number) {
  write(element, "transform", `translateX(${(amount * 100).toFixed(2)}%)`);
  write(element?.firstElementChild as HTMLElement | null | undefined, "transform", `translateX(${(-amount * 100).toFixed(2)}%)`);
}

/**
 * Coloca cada parte del objeto en el avance `p`. Cada valor se escribe en el elemento que lo usa: con
 * variables CSS heredadas el navegador revisaría toda la pieza en cada cuadro.
 */
export function applyFilm(write: Writer, film: FilmElements, p: number, layout: Layout, tilt = { x: 0, y: 0 }): Film {
  const pose = sampleFilm(p, layout);
  const { rig, plate, layers, phone, host } = pose;

  write(film.world, "transform", `translateY(${em(pose.lift * -2)}) rotateX(${deg(tilt.y * -5)}) rotateY(${deg(tilt.x * 7)})`);
  write(film.rig, "transform", `${move(rig.x, rig.y, 0)} scale(${rig.scale.toFixed(4)}) rotateX(${deg(rig.rx)}) rotateZ(${deg(rig.rz)})`);
  film.rolls.forEach(roll => write(roll, "transform", `translateY(${em(pose.sold * -1.15)})`));

  for (const piece of pose.pieces) {
    const parts = film.pieces.get(piece.id);
    if (!parts) continue;
    write(parts.element, "transform", `${move(piece.x, piece.y, piece.z)} rotateX(${deg(piece.rx)}) rotateY(${deg(piece.ry)}) rotateZ(${deg(piece.rz)})`);
    write(parts.front, "visibility", show(piece.frontVisible));
    if (piece.frontVisible) write(parts.front, "transform", `translate(-50%,-50%) scale(${piece.front.toFixed(4)})`);
    write(parts.face, "visibility", show(piece.backVisible));
    write(parts.wipe, "visibility", show(piece.backVisible && piece.paint < 1));
    if (piece.backVisible) wipe(write, parts.wipe, piece.paint);
    parts.edges.forEach((edge, index) => {
      write(edge, "visibility", show(piece.backVisible && piece.thick > 0.01));
      write(edge, "transform", `translateZ(${em((index + 1) * piece.thick * -0.5)})`);
    });
  }

  write(film.plate, "transform", move(plate.x, plate.y, plate.z));
  write(film.plate, "visibility", show(plate.visible));
  for (const { name, element, edges } of film.layers) {
    // Se centra con transform y no con left/top: así el navegador no lo cuenta como salto de diseño (CLS).
    write(element, "transform", move(plate.w / -2, plate.h / -2, layers[name]));
    write(element, "width", em(plate.w));
    write(element, "height", em(plate.h));
    edges.forEach((edge, index) => write(edge, "transform", `translateZ(${em((index + 1) * -plate.thick)})`));
  }
  film.open.forEach(part => write(part, "visibility", show(plate.open)));
  const shift = (size: { w: number; h: number }, share: number) => `translate(${em((plate.w - size.w) * share)},${em((plate.h - size.h) * share)})`;
  write(film.planBody, "transform", shift(plate.plan, 0.5));
  write(film.planLabel, "transform", shift(plate.plan, 0.5));
  write(film.buildBody, "transform", `translate(${em((plate.w - plate.build.w) / 2)},${em(plate.h - plate.build.h)})`);
  write(film.cylinders, "visibility", show(plate.open));
  write(film.cylinders, "transform", `translateZ(${em(layers.data)})`);
  const tall = Math.min(1, Math.max(0, (-layers.data - 2) / 9));
  film.rings.forEach((ring, index) => write(ring, "transform", `translateZ(${em(((index % 6) + 0.2) * tall * 0.7)})`));
  film.lines.forEach(line => write(line, "stroke-dashoffset", 1 - pose.draw));
  wipe(write, film.blueprint, pose.paint);
  write(film.blueprint, "visibility", show(plate.visible && pose.paint < 1));

  write(film.lid, "visibility", show(pose.lidVisible));
  write(film.lid, "width", em(plate.w + pose.lid * 2));
  write(film.lid, "height", em(plate.h + pose.lid * 2));
  write(film.deck, "visibility", show(pose.deck > 0));
  write(film.deck, "width", em(plate.w + pose.lid * 2 + pose.deck * (layout.wide ? 10 : 5)));
  write(film.deck, "transform", `${move(0, plate.h / 2 + pose.lid, -3)} scaleY(${pose.deck.toFixed(4)})`);

  film.callouts.forEach(callout => {
    write(callout, "--on", pose.callouts);
    write(callout, "visibility", show(pose.callouts > 0));
  });
  film.names.forEach(name => {
    write(name, "--on", pose.names);
    write(name, "visibility", show(pose.names > 0));
  });

  write(film.phone, "transform", move(phone.x, phone.y, phone.z));
  write(film.phone, "visibility", show(phone.visible));
  write(film.phone, "--press", pose.press);
  write(film.host, "transform", `${move(host.x, host.y, host.z)} scale(${host.scale.toFixed(4)})`);
  write(film.host, "visibility", show(host.visible));
  write(film.toast, "--on", pose.toast);
  write(film.toast, "--y", em(pose.toastY));
  write(film.toast, "visibility", show(pose.toast > 0));
  return pose;
}

/** Contorno del visor en píxeles, para recortar el interior mientras se cruza. */
export function visorClip(screen: Screen, flood: number) {
  const { astro, growth } = crossingOf(screen, flood);
  const scale = astro * growth;
  return `polygon(${visorShape.map(([x, y]) => `${(screen.width / 2 + x * scale).toFixed(1)}px ${(screen.height / 2 + y * scale).toFixed(1)}px`).join(",")})`;
}

/** Cámara del interior: el objeto empieza a la medida del visor y termina en su tamaño real. */
export function visorCamera(screen: Screen, layout: { wide: boolean; unit: number; anchor: number }, flood: number) {
  const { astro } = crossingOf(screen, 0);
  const start = Math.min(1, (astro * VISOR.rx * 2 * (layout.wide ? 1 : 0.62)) / (layout.unit * (layout.wide ? 108 : 39)));
  const scale = Math.pow(start, 1 - flood);
  const offset = (screen.height / 2 - layout.anchor) * (start < 1 ? (1 - scale) / (1 - start) : 1 - flood);
  return { scale, offset };
}
