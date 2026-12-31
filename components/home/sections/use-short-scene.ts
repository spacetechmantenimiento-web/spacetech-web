"use client";

import { useEffect, useRef, type RefObject } from "react";
import { createWriter, type Writer } from "@/components/home/film/apply";
import { useScrollScene } from "@/components/support/workshop/use-scroll-scene";
import type { View } from "./choreography";

/**
 * Escena corta. En computadora queda fija mientras avanza (menos de una pantalla y media);
 * en celular no retiene el scroll: avanza mientras el dibujo cruza la pantalla.
 * El CSS trae la escena terminada, así que sin JavaScript o con movimiento reducido se ve completa.
 */
export function useShortScene(mounted: RefObject<HTMLElement | null>, draw: (progress: number, view: View, write: Writer, section: HTMLElement) => void) {
  const tools = useRef<{ write: Writer; section: HTMLElement } | null>(null);
  useScrollScene(() => {
    const scene = mounted.current, track = scene?.closest<HTMLElement>("[data-short-track]"), stage = track?.querySelector<HTMLElement>("[data-short-stage]");
    if (!scene || !track || !stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    tools.current = { write: createWriter(), section: track };
    return {
      track, stage,
      range(height) {
        const hold = track.offsetHeight - stage.offsetHeight;
        const top = (element: HTMLElement) => element.getBoundingClientRect().top + window.scrollY;
        if (hold > 40) return [top(track) - height * 0.4, top(track) + hold * 0.92];
        const start = top(scene);
        return [start - height * 0.8, start + scene.offsetHeight / 2 - height * 0.58];
      }
    };
  }, ({ progress, wide }) => {
    if (tools.current) draw(progress, wide ? "wide" : "tall", tools.current.write, tools.current.section);
  }, mounted);
}

/** Marca la sección cuando se ve por primera vez (`data-seen`) y mientras está en pantalla (`data-live`). */
export function useSeen(mounted: RefObject<HTMLElement | null>, onSeen?: (section: HTMLElement) => (() => void) | void) {
  const action = useRef(onSeen);
  action.current = onSeen;
  useEffect(() => {
    const scene = mounted.current, section = scene?.closest<HTMLElement>("section");
    if (!scene || !section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let undo: (() => void) | void;
    section.dataset.seen = "false";
    const first = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      section.dataset.seen = "true";
      undo = action.current?.(section);
      first.disconnect();
    }, { threshold: 0.45 });
    const live = new IntersectionObserver(([entry]) => { section.dataset.live = String(entry.isIntersecting); });
    first.observe(scene);
    live.observe(scene);
    return () => { first.disconnect(); live.disconnect(); undo?.(); };
  }, [mounted]);
}
