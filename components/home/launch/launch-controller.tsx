"use client";

import dynamic from "next/dynamic";
import { useReducedMotion, useScroll } from "framer-motion";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { applyFilm, collectFilm, createWriter, measureLayout, visorCamera, visorClip } from "@/components/home/film/apply";
import { crossingOf, sampleCaptions, sceneAt, stepAt, type Screen } from "@/components/home/film/choreography";

const SMOOTHING_MS = 90;
/** Solo se descarga si la persona pidió menos movimiento. */
const StaticFilm = dynamic(() => import("@/components/home/film/static-film").then(module => module.StaticFilm), { ssr: false });

/**
 * Convierte el scroll nativo en posiciones. Todo lo que se ve es HTML y CSS del servidor;
 * la coreografía vive en film/choreography.ts.
 *
 * Para usar más adelante un video renderizado, una escena puede dibujar su
 * <canvas> escuchando el evento "launch:progress", que entrega el avance (0 a 1).
 */
export function LaunchController({ className, skipClassName, children }: { className: string; skipClassName: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  // Se decide después de cargar: el servidor no sabe qué preferencia tiene cada persona.
  const [showStatic, setShowStatic] = useState(false);
  useEffect(() => setShowStatic(Boolean(reduceMotion)), [reduceMotion]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useEffect(() => {
    const root = ref.current;
    if (!root || reduceMotion) return;
    const part = (name: string) => root.querySelector<HTMLElement>(`[data-launch-${name}]`);
    const stage = part("stage"), hero = part("hero"), space = part("space"), astro = part("astro"), bloom = part("bloom");
    const inside = part("inside"), camera = part("camera"), glass = part("glass"), hud = part("hud");
    const captions = Array.from(root.querySelectorAll<HTMLElement>("[data-launch-caption]"));
    const steps = Array.from(root.querySelectorAll<HTMLElement>("[data-launch-step]"));
    const film = collectFilm(root);
    if (!stage || !hero || !astro || !inside || !film.object) return;
    const object = film.object;
    const write = createWriter();

    let screen: Screen = { width: 0, height: 0, cover: 0, wide: true };
    let layout = { wide: true, spread: 0, unit: 10, anchor: 0 };
    let astroWidth = 1;
    const measure = () => {
      layout = measureLayout(object, hero.offsetHeight);
      screen = { width: hero.offsetWidth, height: hero.offsetHeight, cover: stage.offsetHeight, wide: layout.wide };
      astroWidth = astro.offsetWidth || 1;
    };

    let current = scrollYProgress.get();
    let frame = 0;
    let previous = 0;
    let ready = false;
    const tilt = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const render = () => {
      const pose = applyFilm(write, film, current, layout, tilt);
      const { fly, flood, sweep } = pose;
      const crossing = crossingOf(screen, flood);

      write(hero, "--copy", pose.copy);
      write(astro, "--fly", fly);
      write(astro, "--astro", (1 + (crossing.astro / astroWidth - 1) * fly) * crossing.zoom);
      write(astro, "--tilt-x", tilt.x * (1 - fly));
      write(astro, "--tilt-y", tilt.y * (1 - fly));
      write(space, "--fly", fly);
      write(space, "--flood", flood);
      write(space, "--tilt-x", tilt.x);
      write(space, "--tilt-y", tilt.y);

      // El cruce: la luz barre el cristal y lo de adentro crece hasta llenar la pantalla.
      // Se prepara desde la portada, recortado y sin verse, para que encenderlo no cause un tirón.
      const crossingNow = (ready || sweep > 0) && flood < 1;
      const clip = crossingNow ? visorClip(screen, flood) : "none";
      const radius = crossing.astro * 0.29;
      const edge = -radius * 1.5 + sweep * radius * 3.1;
      const middle = screen.height / 2 - screen.cover / 2;
      const { scale, offset } = visorCamera(screen, layout, flood);
      write(inside, "opacity", ready || sweep > 0 ? "1" : "0");
      write(inside, "clip-path", clip);
      const stop = (extra: number) => `calc(50% + ${(edge - middle * 0.276 + extra).toFixed(1)}px)`;
      write(inside, "mask-image", crossingNow && sweep < 1 ? `linear-gradient(106deg,#000 ${stop(-radius * 0.16)},transparent ${stop(radius * 0.14)})` : "none");
      write(camera, "transform-origin", `50% ${layout.anchor.toFixed(1)}px`);
      write(camera, "transform", `translateY(${offset.toFixed(2)}px) scale(${scale.toFixed(4)})`);
      write(glass, "visibility", sweep > 0 && flood < 1 ? "visible" : "hidden");
      write(glass, "clip-path", clip);
      write(glass, "--size", `${crossing.astro.toFixed(1)}px`);
      write(glass, "--edge", `${edge.toFixed(1)}px`);
      write(glass, "--beam", Math.min(1, (1 - sweep) * 6));
      write(glass, "--growth", crossing.growth);
      write(glass, "--flood", flood);
      write(bloom, "visibility", flood > 0 && flood < 1 ? "visible" : "hidden");
      write(bloom, "--size", `${crossing.astro.toFixed(1)}px`);
      write(bloom, "--growth", crossing.growth);
      write(bloom, "--flood", flood);
      write(hud, "opacity", pose.hud);

      // Al terminar la escena el título sale antes de llegar al menú, para que no se vea cortado.
      const past = root.getBoundingClientRect().bottom < stage.offsetHeight - 12;
      sampleCaptions(current).forEach((value, index) => {
        const state = value > 0 ? "before" : value < 0 || past ? "after" : "on";
        if (captions[index].dataset.state !== state) captions[index].dataset.state = state;
      });
      const step = stepAt(current);
      steps.forEach((item, index) => { item.dataset.current = String(index === step); });
      root.dataset.scene = sceneAt(current);
      root.dispatchEvent(new CustomEvent("launch:progress", { detail: current }));
    };

    const tick = (time: number) => {
      const elapsed = Math.min(previous ? time - previous : 16, 250);
      previous = time;
      const amount = 1 - Math.exp(-elapsed / SMOOTHING_MS);
      const target = scrollYProgress.get();
      const slow = amount * 0.6;
      current = Math.abs(target - current) < 0.0002 ? target : current + (target - current) * amount;
      tilt.x += (tilt.targetX - tilt.x) * slow;
      tilt.y += (tilt.targetY - tilt.y) * slow;
      render();
      const moving = current !== target || Math.abs(tilt.targetX - tilt.x) + Math.abs(tilt.targetY - tilt.y) > 0.002;
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) previous = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };

    // Un salto largo (recargar a media página, "Saltar animación") se refleja al instante.
    const onScroll = (value: number) => {
      if (Math.abs(value - current) > 0.3) current = value;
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

    // Fuera de pantalla, la flotación de Astro se pausa.
    const observer = new IntersectionObserver(([entry]) => { root.dataset.visible = String(entry.isIntersecting); });
    observer.observe(root);
    const resize = new ResizeObserver(() => { measure(); render(); });
    resize.observe(stage);
    resize.observe(hero);
    // Después del final el avance ya no cambia, pero el último título todavía debe salir o volver.
    const onLeaving = () => { if (current > 0.98) wake(); };
    window.addEventListener("scroll", onLeaving, { passive: true });
    const stop = scrollYProgress.on("change", onScroll);
    root.addEventListener("pointermove", onPointer, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    measure();
    render();
    wake();
    const warm = window.setTimeout(() => { ready = true; render(); }, 1250);
    return () => {
      clearTimeout(warm);
      stop();
      window.removeEventListener("scroll", onLeaving);
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", onPointer);
      root.removeEventListener("pointerleave", onLeave);
      delete root.dataset.scene;
      [hero, astro, space, inside, glass, bloom].forEach(element => element?.removeAttribute("style"));
    };
  }, [reduceMotion, scrollYProgress]);

  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("servicios");
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "instant", block: "start" });
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    history.replaceState(null, "", "#servicios");
  };

  return (
    <section ref={ref} id="inicio" className={className} data-launch aria-labelledby="launch-title">
      {children}
      {showStatic && <StaticFilm />}
      <div className={skipClassName} data-launch-skip><a href="#servicios" onClick={skip}>Saltar animación</a></div>
    </section>
  );
}
