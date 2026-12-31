"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Sin cursor no hay "pasar por encima": cada tarjeta hace su demostración al llegar al centro de la pantalla. */
export function CareCards({ className, children }: { className: string; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!list.current || !window.matchMedia("(hover: none)").matches) return;
    const observer = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => { (target as HTMLElement).dataset.demo = String(isIntersecting); }), { rootMargin: "-32% 0px -32% 0px" });
    for (const card of list.current.querySelectorAll("a")) observer.observe(card);
    return () => observer.disconnect();
  }, []);
  return <ul ref={list} className={className}>{children}</ul>;
}
