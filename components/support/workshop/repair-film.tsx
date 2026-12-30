"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { repairSteps } from "./repair-choreography";
import { useNear } from "./use-near";
import styles from "./sections.module.css";

const RepairStage = dynamic(() => import("./repair-stage").then(module => module.RepairStage), { ssr: false });
const StillRepair = dynamic(() => import("./repair-stage").then(module => module.StillRepair), { ssr: false });

/** Sin JavaScript: los cuatro pasos como texto. */
const noScript = `[data-repair-track]{display:block!important;height:auto!important}[data-repair-stage],[data-repair-frame]{position:static!important;height:auto!important;container-type:normal!important}[data-repair-caption]{position:static!important;opacity:1!important;visibility:visible!important;transform:none!important;padding:1.5rem}[data-repair-caption]>*{position:static!important;transform:none!important}[data-repair-steps],[data-repair-skip]{display:none!important}`;

/** Película "Del síntoma a la solución": una laptop, cuatro pasos, dirigida por el scroll. */
export function RepairFilm() {
  const ref = useRef<HTMLElement>(null);
  const near = useNear(ref);
  const reduceMotion = useReducedMotion();
  const [still, setStill] = useState(false);
  useEffect(() => setStill(Boolean(reduceMotion)), [reduceMotion]);

  const goTo = (index: number) => {
    const track = ref.current?.querySelector<HTMLElement>("[data-repair-track]");
    const stage = track?.firstElementChild as HTMLElement | null | undefined;
    if (!track || !stage) return;
    window.scrollTo({ top: track.getBoundingClientRect().top + window.scrollY + (track.offsetHeight - stage.offsetHeight) * repairSteps[index].hold, behavior: "auto" });
  };
  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("servicios-soporte");
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "instant", block: "start" });
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    history.replaceState(null, "", "#servicios-soporte");
  };
  const copy = ({ name, text }: (typeof repairSteps)[number]) => <div className={styles.copy}><h3>{name}</h3><p>{text}</p></div>;

  return <section ref={ref} id="proceso" className={styles.film} aria-labelledby="proceso-titulo" data-fixed-scene>
    <noscript><style>{noScript}</style></noscript>
    <h2 id="proceso-titulo" className="sr-only">Del síntoma a la solución</h2>
    <div className={styles.track} data-repair-track>
      <div className={`${styles.stage} ${styles.lab}`} data-repair-stage>
        <div className={`${styles.frame} ${styles.pinned}`} data-repair-frame>
          {near && !still && <RepairStage section={ref} />}
          {repairSteps.map((step, index) => <article key={step.scene} className={styles.caption} data-repair-caption data-state={index ? "before" : "on"}>{copy(step)}</article>)}
          <ol className={styles.steps} data-repair-steps>
            {repairSteps.map(({ scene, name }, index) => <li key={scene}><button type="button" data-repair-step aria-label={`Ver el paso ${name}`} aria-current={index ? undefined : "step"} onClick={() => goTo(index)}>{name}</button></li>)}
          </ol>
        </div>
      </div>
      <div className={styles.skip} data-repair-skip><a href="#servicios-soporte" onClick={skip}>Saltar animación<ArrowDown aria-hidden /></a></div>
    </div>
    {still && repairSteps.map(step => <article key={step.scene} className={`${styles.scene} ${styles.lab}`}><div className={styles.frame}>{near && <StillRepair scene={step.scene} />}{copy(step)}</div></article>)}
  </section>;
}
