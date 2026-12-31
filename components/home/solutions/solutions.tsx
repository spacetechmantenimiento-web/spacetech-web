"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { mostrarProyectos } from "@/components/home/site-data";
import { HOLDS, solutions } from "./solutions-data";
import styles from "./solutions.module.css";

/** El equipo ilustrado se descarga cuando la sección se acerca; los textos y botones ya vienen en el HTML. */
const SolutionsStage = dynamic(() => import("./stage").then(module => module.SolutionsStage), { ssr: false });
const StillEquipment = dynamic(() => import("./stage").then(module => module.StillEquipment), { ssr: false });

/** La sección que sigue: a ella llevan los enlaces para saltar la escena. */
const next = mostrarProyectos ? { id: "proyectos", name: "Proyectos" } : { id: "soporte", name: "Soporte y PC" };

/** Sin JavaScript: las cuatro soluciones como texto, con sus botones. */
const noScript = `[data-solutions-track]{display:block!important;height:auto!important}[data-solutions-stage],[data-solutions-frame]{position:static!important;height:auto!important;min-height:0!important;container-type:normal!important}[data-solution-caption]{position:static!important;opacity:1!important;visibility:visible!important;transform:none!important;padding:2rem 1.5rem}[data-solution-caption]>*{position:static!important;transform:none!important;margin-top:1rem}[data-solutions-steps],[data-solutions-skip]{display:none!important}`;

function Caption({ index }: { index: number }) {
  const { name, text, cta, href } = solutions[index];
  return <>
    <div className={styles.copy}><h3>{name}</h3><p>{text}</p></div>
    <a className={styles.cta} href={href} target="_blank" rel="noreferrer">{cta}<ArrowUpRight aria-hidden /></a>
  </>;
}

export function Solutions() {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const [near, setNear] = useState(false);
  const [still, setStill] = useState(false);
  const [status, setStatus] = useState("");
  useEffect(() => setStill(Boolean(reduceMotion)), [reduceMotion]);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); observer.disconnect(); } }, { rootMargin: "150% 0px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  // Un espacio final alternado hace que el lector de pantalla repita el aviso en cada clic.
  const announce = useCallback((text: string) => setStatus(last => (last === text ? `${text}\u00a0` : text)), []);

  const goTo = (index: number, behavior: ScrollBehavior) => {
    const track = ref.current?.querySelector<HTMLElement>("[data-solutions-track]");
    const stage = track?.firstElementChild as HTMLElement | null | undefined;
    if (!track || !stage) return;
    window.scrollTo({ top: track.getBoundingClientRect().top + window.scrollY + (track.offsetHeight - stage.offsetHeight) * HOLDS[index], behavior });
  };
  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(next.id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "instant", block: "start" });
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    history.replaceState(null, "", `#${next.id}`);
  };

  return (
    <section ref={ref} id="servicios" className={styles.section} aria-labelledby="solutions-title">
      <noscript><style>{noScript}</style></noscript>
      <header className={styles.header}>
        <h2 id="solutions-title">Una pantalla, cuatro soluciones.</h2>
        <a href={`#${next.id}`} onClick={skip}>Saltar a {next.name} <ArrowDown aria-hidden /></a>
      </header>

      <div data-fixed-scene>
      <div className={styles.track} data-solutions-track>
        <div className={styles.stage} data-solutions-stage>
          <div className={styles.frame} data-solutions-frame>
            {near && !still && <SolutionsStage section={ref} announce={announce} />}
            {solutions.map(({ id }, index) => <article key={id} className={styles.caption} data-solution-caption data-state={index ? "before" : "on"}
              onFocus={event => { if (event.currentTarget.dataset.state !== "on") goTo(index, "instant"); }}><Caption index={index} /></article>)}
            <ol className={styles.steps} data-solutions-steps>
              {solutions.map(({ id, short, name }, index) => <li key={id}><button type="button" data-solution-step aria-label={`Ver ${name}`} aria-current={index ? undefined : "step"} onClick={() => goTo(index, "auto")}>{short}</button></li>)}
            </ol>
          </div>
        </div>
        <div className={styles.skip} data-solutions-skip><a href={`#${next.id}`} onClick={skip}>Saltar animación</a></div>
      </div>

      {still && <div>{solutions.map(({ id, name }, index) => <article key={id} className={`${styles.stage} ${styles.stillScene}`} aria-label={name}>
        <div className={styles.frame}>{near && <StillEquipment index={index} announce={announce} />}<div className={styles.caption} data-state="on"><Caption index={index} /></div></div>
      </article>)}</div>}
      </div>
      <p className="sr-only" role="status">{status}</p>
    </section>
  );
}
