"use client";

import { useEffect, useRef, type RefObject } from "react";

const SMOOTHING_MS = 90;
export type SceneFrame = { progress: number; enter: number; wide: boolean; past: boolean };

export type SceneSource = { track: HTMLElement; stage: HTMLElement; range?: (height: number) => readonly [start: number, end: number] };

/**
 * Convierte el scroll nativo en avance (0 a 1) con el mismo suavizado de las demás películas.
 * `render` recibe cada cuadro; fuera de pantalla, o con todo quieto, no trabaja.
 * Con `range`, la escena decide entre qué posiciones del scroll avanza; sin él, dura lo que permanece fija.
 */
export function useScrollScene(find: () => SceneSource | null, render: (frame: SceneFrame) => void, ready: RefObject<unknown>) {
  const draw = useRef(render);
  const locate = useRef(find);
  draw.current = render;
  useEffect(() => {
    const found = locate.current();
    if (!found || !ready.current) return;
    const { track, stage, range } = found;
    let wide = true, top = 0, travel = 1, height = 1, leap = 0.3, current = 0, enter = 0, frame = 0, previous = 0, near = false;
    const measure = () => {
      wide = window.matchMedia("(min-width: 1100px)").matches;
      height = window.innerHeight;
      top = track.getBoundingClientRect().top + window.scrollY;
      travel = Math.max(1, track.offsetHeight - stage.offsetHeight);
      if (range) {
        const [start, end] = range(height);
        [top, travel] = [start, Math.max(1, end - start)];
        // En un recorrido corto, un giro normal de la rueda no debe contar como salto.
        leap = Math.max(0.3, (height * 0.9) / travel);
      }
    };
    const clamp = (value: number) => Math.min(1, Math.max(0, value));
    const target = () => clamp((window.scrollY - top) / travel);
    const targetEnter = () => clamp(1 - (top - window.scrollY) / (height * 0.8));
    const paint = () => draw.current({ progress: current, enter, wide, past: window.scrollY - top - travel > 12 });
    const tick = (time: number) => {
      const amount = 1 - Math.exp(-Math.min(previous ? time - previous : 16, 250) / SMOOTHING_MS);
      previous = time;
      const [goal, goalEnter] = [target(), targetEnter()];
      current = Math.abs(goal - current) < 0.0002 || Math.abs(goal - current) > leap ? goal : current + (goal - current) * amount;
      enter = Math.abs(goalEnter - enter) < 0.001 || Math.abs(goalEnter - enter) > 0.7 ? goalEnter : enter + (goalEnter - enter) * amount;
      paint();
      const moving = current !== goal || enter !== goalEnter;
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) previous = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    const onScroll = () => { if (near) wake(); };
    const observer = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; if (near) measure(); wake(); }, { rootMargin: "30% 0px" });
    observer.observe(track);
    const resize = new ResizeObserver(() => { measure(); wake(); paint(); });
    resize.observe(stage);
    resize.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    measure();
    current = target();
    enter = targetEnter();
    paint();
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [ready]);
}
