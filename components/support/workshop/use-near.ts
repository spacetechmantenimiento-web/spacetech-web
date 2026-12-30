"use client";

import { useEffect, useState, type RefObject } from "react";

/** Pasa a verdadero una sola vez. Sin margen propio, avisa cuando la sección está por llegar: ahí se descarga su ilustración. */
export function useNear(ref: RefObject<HTMLElement | null>, rootMargin = "150% 0px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); observer.disconnect(); } }, { rootMargin });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return near;
}
