"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Space } from "@/components/home/film/film";
import { pcPurposes, supportWhatsapp } from "../support-data";
import { Cta } from "./cta";
import { holds } from "./pc-choreography";
import { pcHighlights, pcParts } from "./pc-parts";
import { useNear } from "./use-near";
import sections from "./sections.module.css";
import styles from "./pc-film.module.css";

const PcStage = dynamic(() => import("./pc-stage").then(module => module.PcStage), { ssr: false });
const StillPc = dynamic(() => import("./pc-stage").then(module => module.StillPc), { ssr: false });

/** Sin JavaScript: título, las nueve piezas y los usos, como texto. */
const noScript = `[data-pc-track]{display:block!important;height:auto!important}[data-pc-stage],[data-pc-frame]{position:relative!important;height:auto!important;container-type:normal!important}[data-pc-caption]{position:static!important;opacity:1!important;visibility:visible!important;transform:none!important;padding:1rem 1.5rem}[data-pc-caption]>*{position:static!important;transform:none!important;height:auto!important}[data-pc-steps],[data-pc-skip]{display:none!important}`;
const intro = "Diseñamos, armamos o actualizamos tu computadora según su propósito.";
const lower = (name = "") => name.charAt(0).toLowerCase() + name.slice(1);
const listOf = (names: string[]) => names.map(lower).join(" y ");

/** Película "Tu PC, pieza por pieza": el gabinete se arma con el scroll y al final se elige el uso. */
export function PcFilm() {
  const ref = useRef<HTMLElement>(null);
  const near = useNear(ref);
  const reduceMotion = useReducedMotion();
  const [still, setStill] = useState(false);
  const [selected, setSelected] = useState(0);
  useEffect(() => setStill(Boolean(reduceMotion)), [reduceMotion]);
  const purpose = pcPurposes[selected], lit = pcHighlights[purpose.id];

  const goTo = (progress: number, behavior: ScrollBehavior = "auto") => {
    const track = ref.current?.querySelector<HTMLElement>("[data-pc-track]");
    const stage = track?.firstElementChild as HTMLElement | null | undefined;
    if (track && stage) window.scrollTo({ top: track.getBoundingClientRect().top + window.scrollY + (track.offsetHeight - stage.offsetHeight) * progress, behavior });
  };
  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    goTo(1, "instant");
    // El título se puede enfocar cuando la escena ya mostró las opciones.
    const title = ref.current?.querySelector<HTMLElement>("[data-pc-chooser-title]");
    const focus = (tries: number) => { title?.focus({ preventScroll: true }); if (tries && document.activeElement !== title) window.setTimeout(() => focus(tries - 1), 60); };
    focus(12);
  };

  const chooser = <div className={styles.chooser}>
    <h3 tabIndex={-1} data-pc-chooser-title>¿Para qué la vas a usar?</h3>
    <div className={styles.purposes} role="group" aria-label="Uso de tu PC" data-pc-options>
      {pcPurposes.map(({ id, name }, index) => <button key={id} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>{name}</button>)}
    </div>
    <div className={styles.detail} aria-live="polite">
      <strong>{purpose.label}</strong><p>{purpose.description}</p>
      <p className={styles.key}>Piezas clave: <b>{listOf(lit.map(id => pcParts.find(part => part.id === id)?.name ?? id))}</b>.</p>
    </div>
    <Cta href={supportWhatsapp(`Hola SpaceTech, quiero cotizar una PC personalizada para ${purpose.name.toLowerCase()}.`)}>Armar mi PC</Cta>
  </div>;

  return <section ref={ref} id="pc-a-tu-medida" className={`${sections.film} ${styles.film}`} aria-labelledby="pc-titulo" data-fixed-scene>
    <noscript><style>{noScript}</style></noscript>
    {!still && <div className={`${sections.track} ${styles.track}`} data-pc-track>
      <div className={`${sections.stage} ${styles.stage}`} data-pc-stage data-finale="false"><Space />
        <div className={`${sections.frame} ${sections.pinned}`} data-pc-frame>
          {near && <PcStage section={ref} purpose={purpose.id} lit={lit} />}
          <i className={styles.veil} aria-hidden />
          <div className={sections.caption} data-pc-caption data-state="on"><div className={styles.copy}><h2 id="pc-titulo">Tu PC, pieza por pieza</h2><p>{intro}</p></div></div>
          {pcParts.map(({ id, name, text }, index) => <article key={id} className={sections.caption} data-pc-caption data-state="before"><div className={styles.copy}><small>{index + 1} de {pcParts.length}</small><h3>{name}</h3><p>{text}</p></div></article>)}
          <div className={`${sections.caption} ${styles.last}`} data-pc-caption data-state="before">{chooser}</div>
          <ol className={styles.steps} data-pc-steps>
            {pcParts.map(({ id, name }, index) => <li key={id}><button type="button" data-pc-step aria-label={`Ver ${name}`} onClick={() => goTo(holds[index])}><span>{name}</span></button></li>)}
          </ol>
        </div>
      </div>
      <div className={`${sections.skip} ${styles.skip}`} data-pc-skip><a href="#a-domicilio" onClick={skip}>Saltar animación<ArrowDown aria-hidden /></a></div>
    </div>}
    {still && <div className={styles.still}><Space />
      <div className={styles.stillHead}><h2 id="pc-titulo">Tu PC, pieza por pieza</h2><p>{intro}</p></div>
      <div className={styles.stillStage}><div className={sections.frame}>{near && <StillPc purpose={purpose.id} lit={lit} />}{chooser}</div></div>
      <ol className={styles.partList}>{pcParts.map(({ id, name, text }) => <li key={id}><strong>{name}</strong>{text}</li>)}</ol>
    </div>}
  </section>;
}
