"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Con el cursor, el teclado o un toque, la herramienta se levanta y muestra su dato.
 * Los dibujos ya vienen en la página: aquí solo se marca cuál está activa. Escape la baja.
 */
export function ToolHover({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    ref.current?.querySelectorAll<HTMLElement>("[data-tool], [data-tip]").forEach(element => {
      element.dataset.on = String((element.dataset.tool ?? element.dataset.tip) === active);
    });
  }, [active]);
  const toolOf = (target: EventTarget) => (target as HTMLElement).closest<HTMLElement>("[data-tool]")?.dataset.tool ?? null;
  return <div ref={ref} className={className} data-active={active !== null}
    onPointerOver={event => setActive(toolOf(event.target))} onPointerLeave={event => { if (event.pointerType === "mouse") setActive(null); }}
    onClick={event => setActive(toolOf(event.target))}
    onFocus={event => setActive(toolOf(event.target))} onBlur={() => setActive(null)}
    onKeyDown={event => { if (event.key === "Escape") setActive(null); }}>{children}</div>;
}
