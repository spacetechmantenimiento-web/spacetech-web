"use client";

import { useEffect, useRef, type RefObject } from "react";
import { createWriter } from "@/components/home/film/apply";
import { bounds, captionAt, holds, looseParts, sampleBuild, type Finale } from "./pc-choreography";
import type { Vec } from "./poses";
import { homes } from "./tower-homes";
import type { PcPart } from "./pc-parts";
import { Tower, TowerStage } from "./tower";
import { useScrollScene } from "./use-scroll-scene";
import styles from "./pc-film.module.css";
import tower from "./tower.module.css";

const em = (value: number) => `${value.toFixed(3)}em`;
const deg = (value: number) => `${value.toFixed(2)}deg`;
const place = (at: Vec, [x, y, z]: Vec) => `translate3d(${at.map(em).join(",")}) rotateX(${deg(x)}) rotateY(${deg(y)}) rotateZ(${deg(z)})`;
const mark = (element: HTMLElement | null, name: string, value: boolean) => { if (element && element.dataset[name] !== String(value)) element.dataset[name] = String(value); };

/** Destellos: rayos cortos alrededor del punto donde encaja la pieza. */
const rays = Array.from({ length: 12 }, (_, index) => { const angle = (index * Math.PI) / 6, from = 62, to = index % 2 ? 82 : 94; return `M${100 + Math.cos(angle) * from} ${100 + Math.sin(angle) * from}L${100 + Math.cos(angle) * to} ${100 + Math.sin(angle) * to}`; }).join("");

function collect(object: HTMLElement, stage: HTMLElement) {
  return {
    object, stage, rig: object.querySelector<HTMLElement>("[data-pc-rig]"), glow: object.querySelector<HTMLElement>("[data-pc-glow]"), flash: object.querySelector<HTMLElement>("[data-pc-flash]"),
    pieces: looseParts.map(part => ({ part, element: object.querySelector<HTMLElement>(`[data-pc="${part}"]`) })),
    captions: Array.from(stage.querySelectorAll<HTMLElement>("[data-pc-caption]")), steps: Array.from(stage.querySelectorAll<HTMLElement>("[data-pc-step]")),
    title: stage.querySelector<HTMLElement>("[data-pc-chooser-title]"), options: stage.querySelector<HTMLElement>("[data-pc-options]")
  };
}

/** El hueco entre el título y las opciones, en em de la torre. */
function measureFinale({ object, stage, title, options }: ReturnType<typeof collect>): Finale {
  const unit = parseFloat(getComputedStyle(object).fontSize), top = stage.getBoundingClientRect().top;
  const from = (title?.getBoundingClientRect().bottom ?? 0) - top, to = (options?.getBoundingClientRect().top ?? 0) - top;
  return { y: ((from + to) / 2 - object.offsetTop) / unit - 1.2, scale: Math.min(0.66, (to - from) / unit / 71) };
}

/** Dibuja el armado y lo mueve con el scroll. */
export function PcStage({ section, purpose, lit }: { section: RefObject<HTMLElement | null>; purpose: string; lit: readonly PcPart[] }) {
  const mounted = useRef<HTMLDivElement>(null);
  const tools = useRef<{ parts: ReturnType<typeof collect>; write: ReturnType<typeof createWriter>; finale?: Finale; size: string } | null>(null);

  useEffect(() => {
    const object = mounted.current;
    if (!object) return;
    const observer = new IntersectionObserver(([entry]) => mark(object, "seen", entry.isIntersecting));
    observer.observe(object.parentElement as HTMLElement);
    return () => observer.disconnect();
  }, []);

  useScrollScene(() => {
    const track = section.current?.querySelector<HTMLElement>("[data-pc-track]");
    const stage = track?.querySelector<HTMLElement>("[data-pc-stage]");
    if (!track || !stage || !mounted.current) return null;
    tools.current = { parts: collect(mounted.current, stage), write: createWriter(), size: "" };
    return { track, stage };
  }, ({ progress, enter, wide }) => {
    const tool = tools.current;
    if (!tool) return;
    const { parts, write } = tool;
    const size = `${window.innerWidth}x${parts.stage.offsetHeight}`;
    if (size !== tool.size) { tool.size = size; tool.finale = wide ? undefined : measureFinale(parts); }
    const pose = sampleBuild(progress, wide, enter, tool.finale);
    const { camera } = pose;
    write(parts.rig, "transform", `translate3d(${em(camera.x)},${em(camera.y)},0) scale(${camera.scale.toFixed(4)}) rotateX(${deg(camera.rx)}) rotateY(${deg(camera.ry)})`);
    write(parts.glow, "opacity", pose.glow);
    for (const { part, element } of parts.pieces) {
      const { at, turn, show } = pose.parts[part];
      write(element, "transform", place(at, turn));
      write(element, "visibility", show ? "visible" : "hidden");
    }
    write(parts.flash, "visibility", pose.flash ? "visible" : "hidden");
    if (pose.flash) {
      const { part, amount } = pose.flash, [low, high] = bounds[part], home = homes[part];
      const wideness = Math.min(34, Math.max(12, Math.max(high[0] - low[0], high[1] - low[1]) * 1.25)) / 20;
      write(parts.flash, "transform", `translate3d(${em(home[0] + (low[0] + high[0]) / 2)},${em(home[1] + (low[1] + high[1]) / 2)},${em(home[2] + high[2] + 1.6)}) scale(${(wideness * (0.55 + amount * 0.6)).toFixed(4)})`);
      write(parts.flash?.firstElementChild as HTMLElement | null, "opacity", Math.sin(Math.PI * Math.sqrt(amount)));
    }
    mark(parts.object, "fans", pose.fans);
    mark(parts.object, "lights", pose.lights);

    const current = captionAt(progress);
    mark(parts.object, "finale", current === parts.captions.length - 1);
    mark(parts.stage, "finale", current === parts.captions.length - 1);
    parts.captions.forEach((caption, index) => {
      const state = index > current || (index === 0 && enter < 0.45) ? "before" : index < current ? "after" : "on";
      if (caption.dataset.state !== state) caption.dataset.state = state;
    });
    parts.steps.forEach((step, index) => {
      if (index === Math.max(0, current - 1)) step.setAttribute("aria-current", "step"); else step.removeAttribute("aria-current");
      mark(step, "done", progress > holds[index] - 0.03);
    });
  }, mounted);

  return <div ref={mounted} className={`${tower.object} ${styles.object}`} data-fans="false" data-lights="false" data-finale="false" aria-hidden="true">
    <div className={tower.rig} data-pc-rig>
      <i className={tower.glow} data-pc-glow /><Tower purpose={purpose} lit={lit} />
      <div className={tower.part} data-pc-flash><i className={styles.flash}><svg viewBox="0 0 200 200"><path d={rays} stroke="#fff" strokeWidth="5" strokeLinecap="round" /></svg></i></div>
    </div>
  </div>;
}

/** Con movimiento reducido: la torre terminada y encendida, quieta. */
export function StillPc({ purpose, lit }: { purpose: string; lit: readonly PcPart[] }) {
  return <TowerStage className={styles.stillTower}><Tower purpose={purpose} lit={lit} /></TowerStage>;
}
