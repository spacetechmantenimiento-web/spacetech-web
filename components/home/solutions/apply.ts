import { cablePoint, layerIds, nodeIds, sampleSolutions } from "./choreography";
import type { Writer } from "../film/apply";

const em = (value: number) => `${value.toFixed(3)}em`;
const move = ({ x, y, z }: { x: number; y: number; z: number }) => `translate3d(${em(x)},${em(y)},${em(z)})`;
const show = (visible: boolean) => (visible ? "visible" : "hidden");

export function collectSolutions(root: ParentNode) {
  const one = (name: string) => root.querySelector<HTMLElement>(`[data-s="${name}"]`);
  const all = (name: string) => Array.from(root.querySelectorAll<HTMLElement>(`[data-s="${name}"]`));
  return {
    rig: one("rig"), desk: one("desk"), stand: one("stand"), computer: one("computer"), printer: one("printer"), phone: one("phone"),
    panel: one("panel"), off: one("off"), charge: one("charge"), ticket: one("ticket"), rolls: all("roll"),
    browser: one("browser"), blueprint: one("blueprint"), blocks: all("block"), covers: all("cover"),
    layers: layerIds.map(id => one(`layer-${id}`)), nodes: nodeIds.map(id => one(`node-${id}`)), pads: nodeIds.map(id => one(`pad-${id}`)),
    shades: { monitor: one("shade-monitor"), computer: one("shade-computer"), printer: one("shade-printer"), phone: one("shade-phone"), stack: one("shade-stack") },
    cable: one("cable"), lit: root.querySelector<SVGElement>('[data-s="lit"]'), pulse: root.querySelector<SVGElement>('[data-s="pulse"]'),
    reveal: one("reveal"), links: all("link"), label: one("label")
  };
}
export type SolutionElements = ReturnType<typeof collectSolutions>;

/** Coloca todo el equipo en el avance `p`. `reprint`: ticket impreso con el botón "Cobrar" (0 a 1). */
export function applySolutions(write: Writer, parts: SolutionElements, p: number, wide: boolean, enter = 1, tilt = { x: 0, y: 0 }, reprint: number | null = null) {
  const pose = sampleSolutions(p, wide, enter);
  const { camera, stand, shadows } = pose;

  write(parts.rig, "transform", `translate3d(${em(camera.x)},${em(camera.y)},0) scale(${camera.scale.toFixed(4)}) rotateX(${(camera.rx - tilt.y * 4).toFixed(2)}deg) rotateY(${(camera.ry + tilt.x * 6).toFixed(2)}deg)`);
  write(parts.desk, "transform", `translateY(${em(pose.desk)}) rotateX(90deg)`);
  write(parts.desk, "visibility", show(wide || pose.desk < 52));
  write(parts.stand, "transform", `translate3d(${em(stand.x)},${em(stand.y)},${em(stand.z)}) scaleY(${stand.tall.toFixed(4)})`);
  write(parts.stand, "visibility", show(stand.tall > 0.001));

  for (const name of ["computer", "printer", "phone"] as const) {
    write(parts[name], "transform", move(pose[name]) + (name === "phone" ? ` rotateY(-4deg) scale(${pose.phone.scale.toFixed(4)})` : ""));
    write(parts[name], "visibility", show(pose[name].visible));
  }
  const spots = { monitor: stand, computer: pose.computer, printer: pose.printer, phone: pose.phone, stack: { x: -5, z: 2 } };
  for (const name of Object.keys(spots) as (keyof typeof spots)[]) {
    write(parts.shades[name], "opacity", shadows[name]);
    write(parts.shades[name], "transform", `translate3d(${em(spots[name].x)},${em(spots[name].z)},.06em)`);
  }

  // Punto de venta
  const sold = Math.max(pose.sold, reprint === null ? 0 : 1);
  write(parts.off, "opacity", 1 - pose.power);
  write(parts.off, "visibility", show(pose.power < 1));
  write(parts.charge, "transform", `scale(${(1 - pose.press * 0.07).toFixed(4)})`);
  parts.rolls.forEach(roll => write(roll, "transform", `translateY(${(sold * -50).toFixed(2)}%)`));
  write(parts.ticket, "transform", `translateY(${((1 - (reprint ?? pose.print)) * 101).toFixed(2)}%)`);

  // Sitio web: la pasada de luz solo mueve capas (la caja avanza y su contenido retrocede).
  const wipe = (element: HTMLElement | null, amount: number) => {
    write(element, "transform", `translateX(${((amount - 1) * 101).toFixed(2)}%)`);
    write(element?.firstElementChild as HTMLElement | null, "transform", `translateX(${((1 - amount) * 101).toFixed(2)}%)`);
  };
  wipe(parts.browser, pose.browser);
  write(parts.browser, "visibility", show(pose.browser > 0 && !pose.blueprint));
  write(parts.blueprint, "visibility", show(pose.blueprint && pose.bodies[3].frontVisible));
  pose.blocks.forEach(({ z, built }, index) => {
    write(parts.blocks[index], "transform", `translateZ(${em(z)})`);
    write(parts.blocks[index], "visibility", show(pose.blocksVisible));
    write(parts.covers[index], "transform", `translateX(${(built * 102).toFixed(2)}%)`);
    write(parts.covers[index], "visibility", show(pose.blocksVisible && built < 1));
  });

  // Capas, monitor y pasos: cuatro cuerpos con dos caras.
  pose.bodies.forEach((body, index) => {
    const front = index === 3 ? parts.panel : parts.layers[index];
    write(front, "transform", `${move(body)} rotateY(${body.ry.toFixed(2)}deg) scale(${body.scale.toFixed(4)})`);
    write(front, "visibility", show(body.frontVisible));
    write(parts.nodes[index], "transform", `${move(body)} rotateY(${(body.ry - 180).toFixed(2)}deg)`);
    write(parts.nodes[index], "visibility", show(body.backVisible));
    const node = parts.nodes[index];
    const state = index === pose.active ? "on" : index < pose.active ? "done" : "wait";
    if (node && node.dataset.state !== state) {
      node.dataset.state = state;
      if (parts.pads[index]) parts.pads[index].dataset.state = state;
    }
    write(parts.pads[index], "scale", pose.pads[index]);
    write(parts.pads[index], "visibility", show(pose.pads[index] > 0));
  });
  write(parts.reveal, "clip-path", pose.reveal < 1 ? `inset(-1em ${((1 - pose.reveal) * 100).toFixed(2)}% -1em -1em)` : "none");

  const point = cablePoint(pose.flow);
  write(parts.cable, "opacity", pose.cable);
  write(parts.cable, "visibility", show(pose.cable > 0));
  write(parts.lit, "stroke-dashoffset", 1 - pose.flow);
  write(parts.pulse, "transform", `translate(${point.x.toFixed(1)}px,${point.y.toFixed(1)}px)`);
  parts.links.forEach((link, index) => write(link, "scale", `1 ${Math.min(1, Math.max(0, pose.flow * 3 - index)).toFixed(4)}`));
  write(parts.label, "visibility", show(pose.label));
  return pose;
}
