"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, type RefObject } from "react";
import { createWriter } from "../film/apply";
import { applySolutions, collectSolutions } from "./apply";
import { sampleCaptions, stepAt } from "./choreography";
import { Computer, Monitor, PosScreen, Printer } from "./equipment";
import { Flow } from "./flow";
import { BlueprintScreen, BrowserScreen, BusinessLayer, PageBlocks, PhonePage } from "./screens";
import { Slab } from "./solids";
import { HOLDS } from "./solutions-data";
import styles from "./stage.module.css";

const SMOOTHING_MS = 90;
const PRINT_MS = 1100;
const isWide = () => window.matchMedia("(min-width: 1100px)").matches;

/** Todo el equipo, una sola vez. applySolutions() lo coloca. */
function Equipment({ onCharge }: { onCharge?: () => void }) {
  return <div className={styles.object}><div className={styles.rig} data-s="rig">
    <div className={styles.desk} data-s="desk" aria-hidden="true">
      <Slab className={styles.top}><b /></Slab>
      {["monitor", "computer", "printer", "phone", "stack"].map(name => <i key={name} className={styles.shade} data-for={name} data-s={`shade-${name}`} />)}
    </div>
    <Monitor floating={<PageBlocks />}><PosScreen onCharge={onCharge} /><BrowserScreen /><BlueprintScreen /></Monitor>
    <Computer />
    <Printer />
    <div className={styles.phoneAt} data-s="phone" aria-hidden="true"><PhonePage /></div>
    {[0, 1, 2].map(index => <BusinessLayer key={index} index={index} />)}
    <Flow />
  </div></div>;
}

/** Arranca el ticket anterior y devuelve el momento en que empieza a salir el nuevo. */
function tearTicket(root: HTMLElement) {
  const paper = root.querySelector<HTMLElement>('[data-s="ticket"]')?.parentElement;
  if (!paper || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const old = paper.cloneNode(true) as HTMLElement;
  old.querySelector("[data-s]")?.removeAttribute("data-s");
  paper.after(old);
  old.animate([{ opacity: 1 }, { opacity: 0, translate: "-3em -12em", rotate: "-14deg" }], { duration: 420, easing: "cubic-bezier(.4,0,.8,.4)", fill: "forwards" })
    .finished.finally(() => old.remove());
}

/** Convierte el scroll nativo en posiciones, con el mismo suavizado de la película de portada. */
export function SolutionsStage({ section, announce }: { section: RefObject<HTMLElement | null>; announce: (text: string) => void }) {
  const charge = useRef<() => void>(() => {});

  useEffect(() => {
    const root = section.current;
    const track = root?.querySelector<HTMLElement>("[data-solutions-track]");
    const stage = track?.querySelector<HTMLElement>("[data-solutions-stage]");
    if (!root || !track || !stage) return;
    const parts = collectSolutions(stage);
    const captions = Array.from(stage.querySelectorAll<HTMLElement>("[data-solution-caption]"));
    const steps = Array.from(stage.querySelectorAll<HTMLElement>("[data-solution-step]"));
    const write = createWriter();
    let wide = isWide();
    let top = 0, travel = 1, height = 1;
    let current = 0, enter = 0, frame = 0, previous = 0;
    let printing: number | null = null;
    const tilt = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const measure = () => {
      wide = isWide();
      height = window.innerHeight;
      top = track.getBoundingClientRect().top + window.scrollY;
      travel = Math.max(1, track.offsetHeight - stage.offsetHeight);
    };
    const target = () => Math.min(1, Math.max(0, (window.scrollY - top) / travel));
    const targetEnter = () => Math.min(1, Math.max(0, 1 - (top - window.scrollY) / (height * 0.8)));

    const render = (time: number) => {
      let reprint: number | null = null;
      if (printing !== null) {
        reprint = Math.min(1, Math.max(0, (time - printing) / PRINT_MS));
        if (current > 0.24) printing = null;
      }
      applySolutions(write, parts, current, wide, enter, tilt, reprint);
      const past = window.scrollY - top - travel > 12;
      sampleCaptions(current).forEach((value, index) => {
        const state = value > 0 || (index === 0 && enter < 0.55) ? "before" : value < 0 || past ? "after" : "on";
        if (captions[index].dataset.state !== state) captions[index].dataset.state = state;
      });
      const step = stepAt(current);
      steps.forEach((item, index) => {
        if (index === step) item.setAttribute("aria-current", "step"); else item.removeAttribute("aria-current");
      });
      if (parts.charge) (parts.charge as HTMLButtonElement).disabled = current > 0.24;
      return reprint !== null && reprint < 1;
    };
    const tick = (time: number) => {
      const elapsed = Math.min(previous ? time - previous : 16, 250);
      previous = time;
      const amount = 1 - Math.exp(-elapsed / SMOOTHING_MS);
      const [goal, goalEnter] = [target(), targetEnter()];
      current = Math.abs(goal - current) < 0.0002 || Math.abs(goal - current) > 0.3 ? goal : current + (goal - current) * amount;
      enter = Math.abs(goalEnter - enter) < 0.001 || Math.abs(goalEnter - enter) > 0.7 ? goalEnter : enter + (goalEnter - enter) * amount;
      tilt.x += (tilt.targetX - tilt.x) * amount * 0.6;
      tilt.y += (tilt.targetY - tilt.y) * amount * 0.6;
      const busy = render(time);
      const moving = busy || current !== goal || enter !== goalEnter || Math.abs(tilt.targetX - tilt.x) + Math.abs(tilt.targetY - tilt.y) > 0.002;
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) previous = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    charge.current = () => {
      if (printing !== null || current > 0.158) tearTicket(stage);
      printing = performance.now() + 260;
      parts.charge?.animate([{ scale: 1 }, { scale: 0.92 }, { scale: 1 }], { duration: 220 });
      announce("Venta de demostración cobrada: se imprimió el ticket.");
      wake();
    };

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const onPointer = (event: PointerEvent) => {
      if (!finePointer.matches) return;
      tilt.targetX = event.clientX / window.innerWidth - 0.5;
      tilt.targetY = event.clientY / window.innerHeight - 0.5;
      wake();
    };
    const onLeave = () => { tilt.targetX = 0; tilt.targetY = 0; wake(); };
    // Fuera de pantalla no trabaja.
    let near = false;
    const onScroll = () => { if (near) wake(); };
    const observer = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; if (near) measure(); wake(); }, { rootMargin: "30% 0px" });
    observer.observe(track);
    const resize = new ResizeObserver(() => { measure(); wake(); });
    resize.observe(stage);
    resize.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    stage.addEventListener("pointermove", onPointer, { passive: true });
    stage.addEventListener("pointerleave", onLeave);
    measure();
    current = target();
    enter = targetEnter();
    render(performance.now());
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      stage.removeEventListener("pointermove", onPointer);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [announce, section]);

  return <Equipment onCharge={() => charge.current()} />;
}

/** Movimiento reducido: el mismo equipo, quieto en el mejor momento de cada solución. */
export function StillEquipment({ index, announce }: { index: number; announce: (text: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const write = createWriter();
    const parts = collectSolutions(root);
    const place = () => { applySolutions(write, parts, HOLDS[index], isWide()); };
    const resize = new ResizeObserver(place);
    resize.observe(root);
    place();
    if (parts.charge) (parts.charge as HTMLButtonElement).disabled = index > 0;
    return () => resize.disconnect();
  }, [index, reduce]);
  return <div ref={ref} className={styles.still}><Equipment onCharge={() => announce("Venta de demostración cobrada: se imprimió el ticket.")} /></div>;
}
