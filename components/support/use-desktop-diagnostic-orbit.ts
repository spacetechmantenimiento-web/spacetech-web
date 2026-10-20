"use client";

import { useScroll, useSpring } from "framer-motion";
import { useEffect, useRef, type RefObject } from "react";
import { advanceDiagnosticOrbit, diagnosticOrbitZones, sampleDiagnosticOrbit } from "./desktop-diagnostic-orbit";

export function useDesktopDiagnosticOrbit(ref: RefObject<HTMLDivElement | null>, visible: boolean, reduced: boolean | null) {
  const current = useRef(0);
  const geometry = useRef<{ x: number; y: number }[][] | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scroll = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: .35 });

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const segments = Array.from(root.querySelectorAll<SVGPathElement>("[data-orbit-segment]"));
    if (!geometry.current) {
      const lengths = segments.map(segment => segment.getTotalLength());
      // Sample the fixed SVG route once; animation frames only interpolate cached points.
      geometry.current = segments.map((segment, index) => Array.from({ length: 121 }, (_, step) => {
          const point = segment.getPointAtLength(lengths[index] * step / 120);
          return { x: point.x, y: point.y };
        }));
    }
    const points = geometry.current;
    const fronts = Array.from(root.querySelectorAll<HTMLDivElement>("[data-orbit-core]"));
    const zones = diagnosticOrbitZones.map(zone => ({
      element: root.querySelector<SVGGElement>(`[data-diagnostic-zone="${zone.id}"]`)!,
      link: root.querySelector<SVGPathElement>(`[data-orbit-link="${zone.id}"]`)!
    }));
    const mobile = window.matchMedia("(max-width: 767px)");
    let frame = 0;
    let last = 0;
    let disposed = false;
    let scale = root.getBoundingClientRect().width / 760;
    const values = new WeakMap<Element, Map<string, string>>();

    function update(element: SVGElement | HTMLElement, key: string, value: string, attribute = false) {
      let cached = values.get(element);
      if (!cached) { cached = new Map(); values.set(element, cached); }
      if (cached.get(key) === value) return;
      cached.set(key, value);
      if (attribute) element.setAttribute(key, value);
      else element.style.setProperty(key, value);
    }

    function render(value: number) {
      const pose = sampleDiagnosticOrbit(value);
      const position = pose.travel * 120;
      const low = Math.min(119, Math.floor(position));
      const blend = position - low;
      const a = points[pose.leg][low], b = points[pose.leg][low + 1];
      const point = { x: a.x + (b.x - a.x) * blend, y: a.y + (b.y - a.y) * blend };
      const stability = pose.zones.filter(zone => zone.status === "stable").length / pose.zones.length;
      update(root!, "--stability", String(stability));
      update(root!, "data-orbit-progress", pose.progress.toFixed(4), true);
      update(root!, "data-orbit-state", pose.phase, true);
      update(root!, "data-ready", String(pose.progress === 1), true);
      fronts.forEach(core => {
        const front = core.dataset.orbitCore === "front";
        const opacity = pose.orbOpacity * (front ? pose.front : 1 - pose.front);
        if (opacity > 0) {
          update(core, "transform", `translate3d(${((point.x - 382) * scale).toFixed(2)}px,${((point.y - 282) * scale).toFixed(2)}px,0)`);
          update(core, "--orb-angle", `${(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI).toFixed(1)}deg`);
        }
        update(core, "opacity", opacity.toFixed(3));
        update(core, "--dock", pose.dock.toFixed(3));
        update(core, "--orb-tail-opacity", pose.travel > 0 && pose.travel < 1 ? (1 - pose.dock).toFixed(3) : "0");
        update(core, "data-review", String(pose.travel === 1 && pose.zones.some(zone => zone.active === 1 && zone.complete < 1)), true);
      });
      pose.zones.forEach((zone, index) => {
        const { element, link } = zones[index];
        update(element, "--zone-complete", zone.status === "stable" ? "1" : "0");
        update(element, "--zone-active", zone.status === "scanning" ? "1" : "0");
        update(element, "data-status", zone.status, true);
        update(link, "stroke-dashoffset", (1 - zone.complete).toFixed(3));
        update(link, "opacity", ((.12 + zone.complete * .3 + zone.active * .35) * (1 - pose.dock * .45)).toFixed(3));
      });
    }

    function tick(now: number) {
      frame = 0;
      if (disposed || !visible || document.hidden || reduced || current.current >= 1) return;
      const elapsed = last ? now - last : 0;
      last = now;
      current.current = advanceDiagnosticOrbit(current.current, elapsed, scroll.get(), mobile.matches ? 12000 : 14000);
      render(current.current);
      if (current.current < 1) frame = requestAnimationFrame(tick);
    }
    function start() {
      if (!frame && !disposed && visible && !document.hidden && !reduced && current.current < 1) { last = 0; frame = requestAnimationFrame(tick); }
    }
    function visibilityChange() {
      cancelAnimationFrame(frame); frame = 0; last = 0;
      if (!document.hidden) start();
    }

    if (reduced) current.current = 1;
    update(root, "--scene-scale", String(scale));
    render(current.current);
    const resize = new ResizeObserver(entries => {
      scale = entries[0].contentRect.width / 760;
      update(root, "--scene-scale", String(scale));
      render(current.current);
    });
    resize.observe(root);
    start();
    const unsubscribe = scroll.on("change", start);
    document.addEventListener("visibilitychange", visibilityChange);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      unsubscribe();
      resize.disconnect();
      document.removeEventListener("visibilitychange", visibilityChange);
    };
  }, [ref, visible, reduced, scroll]);
}
