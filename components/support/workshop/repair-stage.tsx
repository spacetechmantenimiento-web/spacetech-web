"use client";

import Image from "next/image";
import { useRef, type RefObject } from "react";
import { createWriter } from "@/components/home/film/apply";
import { Laptop } from "./laptop";
import { laptopTags, project, type Camera, type LaptopScene, type Vec } from "./poses";
import { repairCaptions, repairStepAt, repairSteps, sampleRepair } from "./repair-choreography";
import { OffScreen, ProposalScreen, VerifiedScreen } from "./screens";
import { Guide, StillScene } from "./stage";
import { useScrollScene } from "./use-scroll-scene";
import sections from "./sections.module.css";
import styles from "./stage.module.css";

const em = (value: number) => `${value.toFixed(3)}em`;
const place = (at: Vec, [x, y, z]: Vec = [0, 0, 0]) => `translate3d(${at.map(em).join(",")}) rotateX(${x.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg) rotateZ(${z.toFixed(2)}deg)`;
const show = (visible: boolean) => (visible ? "visible" : "hidden");
/** Hacia dónde sale cada mota al limpiar el ventilador. */
const dust = [[0, -14, 8], [-9, -11, 6], [-4, -16, 3], [5, -13, 7], [9, -9, 2], [-13, -7, 1], [1, -19, 5]] as const;

function collect(root: HTMLElement) {
  const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
  const part = (name: string) => root.querySelector<HTMLElement>(`[data-w="${name}"]`);
  return {
    rig: root.querySelector<HTMLElement>("[data-repair-rig]"), beam: root.querySelector<HTMLElement>("[data-repair-beam]"), astro: root.querySelector<HTMLElement>("[data-repair-astro]"),
    parts: ["battery", "board", "ram1", "ram2", "ssd", "cpu", "pipe", "fan"].map(name => ({ name, element: part(name) })),
    tray: part("tray"), deck: part("deck"), deckFaces: Array.from(part("deck")?.firstElementChild?.children ?? []) as HTMLElement[], lid: part("lid"),
    blades: root.querySelector<SVGElement>('[data-w="fan"] [data-part="blades"]'), dust: all("[data-dust]"),
    proposal: root.querySelector<HTMLElement>('[data-screen="propuesta"]'), button: root.querySelector<HTMLElement>("[data-screen-button]"), verified: root.querySelector<HTMLElement>('[data-screen="verificado"]'),
    guides: all("[data-repair-guide]"), captions: all("[data-repair-caption]"), steps: all("[data-repair-step]")
  };
}

/** Astro observa la revisión. */
const Watcher = () => <div className={sections.watcher} data-repair-astro aria-hidden="true"><i /><Image className={sections.watcherAstro} src="/brand/astro-tecnico.webp" alt="" width={946} height={1385} sizes="(min-width: 640px) 260px, 25vw" /></div>;

export function RepairStage({ section }: { section: RefObject<HTMLElement | null> }) {
  const mounted = useRef<HTMLDivElement>(null);
  const tools = useRef<{ parts: ReturnType<typeof collect>; write: ReturnType<typeof createWriter> } | null>(null);
  useScrollScene(() => {
    const track = section.current?.querySelector<HTMLElement>("[data-repair-track]");
    const stage = track?.querySelector<HTMLElement>("[data-repair-stage]");
    if (!track || !stage) return null;
    tools.current = { parts: collect(stage), write: createWriter() };
    return { track, stage };
  }, ({ progress, enter, wide, past }) => {
    if (!tools.current) return;
    const { parts, write } = tools.current;
    const pose = sampleRepair(progress, wide, enter);
    const { camera } = pose;
    write(parts.rig, "transform", `translate3d(${em(camera.x)},${em(camera.y)},0) scale(${camera.scale.toFixed(4)}) rotateX(${camera.rx.toFixed(2)}deg) rotateY(${camera.ry.toFixed(2)}deg)`);
    write(parts.tray, "transform", place(pose.parts.tray.at));
    for (const { name, element } of parts.parts) {
      const { at, turn, show: visible, lit, dim } = pose.parts[name];
      write(element, "transform", place(at, turn));
      write(element, "visibility", show(visible));
      if (element && element.dataset.lit !== String(lit)) element.dataset.lit = String(lit);
      if (element && element.dataset.dim !== String(dim)) element.dataset.dim = String(dim);
    }
    write(parts.deck, "transform", place([0, pose.deck.y, 0]));
    write(parts.deck, "visibility", show(pose.deck.shown > 0));
    parts.deckFaces.forEach(face => write(face, "opacity", pose.deck.shown));
    write(parts.lid, "transform", place(pose.lid.at, [pose.lid.turn, 0, 0]));
    write(parts.beam, "transform", place([0, pose.beam.y, 0]));
    write(parts.beam, "visibility", show(pose.beam.shown > 0));
    write(parts.beam?.firstElementChild as HTMLElement | null, "opacity", pose.beam.shown);
    write(parts.blades, "transform", `rotate(${pose.spin.toFixed(1)}deg)`);
    parts.dust.forEach((mote, index) => {
      const amount = Math.min(1, Math.max(0, pose.dust * 1.5 - index * 0.07));
      write(mote, "transform", `translate3d(${dust[index].map(value => em(value * amount)).join(",")})`);
      write(mote, "opacity", amount > 0 && amount < 1 ? Math.sin(Math.PI * amount) * 0.9 : 0);
    });
    write(parts.proposal, "opacity", pose.proposal);
    write(parts.proposal, "visibility", show(pose.proposal > 0));
    write(parts.button, "transform", `scale(${(1 - pose.press * 0.09).toFixed(4)})`);
    write(parts.verified, "opacity", pose.verified);
    write(parts.verified, "visibility", show(pose.verified > 0));
    write(parts.astro, "opacity", pose.astro.shown);
    write(parts.astro, "visibility", show(pose.astro.shown > 0));
    write(parts.astro, "transform", `translateX(calc(-50% + ${pose.astro.x.toFixed(2)}%))`);
    parts.guides.forEach(guide => {
      const [step, x, y, z, big] = (guide.dataset.repairGuide ?? "").split(",").map(Number);
      const on = pose.tags[step] && Boolean(big) === wide;
      if (on) {
        const spot = project([x, y, z], camera as Camera);
        write(guide, "transform", `translate(${em(spot.x)},${em(spot.y)})`);
      }
      if (guide.dataset.on !== String(on)) guide.dataset.on = String(on);
    });
    repairCaptions(progress).forEach((value, index) => {
      const state = value > 0 || (index === 0 && enter < 0.55) ? "before" : value < 0 || past ? "after" : "on";
      if (parts.captions[index].dataset.state !== state) parts.captions[index].dataset.state = state;
    });
    const current = repairStepAt(progress);
    parts.steps.forEach((item, index) => { if (index === current) item.setAttribute("aria-current", "step"); else item.removeAttribute("aria-current"); });
  }, mounted);

  return <>
    <div ref={mounted} className={styles.object} data-film aria-hidden="true">
      <div className={styles.rig} data-repair-rig>
        <div className={styles.layer}><i className={styles.shadow} /></div>
        <Laptop screen={<><OffScreen /><ProposalScreen /><VerifiedScreen /></>} />
        <div className={styles.layer} data-repair-beam><i className={styles.beam} /></div>
      </div>
      {repairSteps.flatMap(({ scene }, step) => [true, false].flatMap(wide => laptopTags(scene, wide).map(tag =>
        <Guide key={`${scene}${wide}${tag.text}`} tag={tag} wide={wide} data-repair-guide={[step, ...tag.on, wide ? 1 : 0].join(",")} />)))}
    </div>
    <Watcher />
  </>;
}

export function StillRepair({ scene }: { scene: LaptopScene }) {
  return <><StillScene scene={scene} />{scene === "revisamos" && <Watcher />}</>;
}
