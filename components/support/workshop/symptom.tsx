"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { diagnosticUrl } from "../support-data";
import { partNames, symptoms } from "../symptoms";
import { Cta } from "./cta";
import { symptomPose, symptomTags } from "./poses";
import { MessageScreen } from "./screens";
import { useNear } from "./use-near";
import styles from "./sections.module.css";

const LaptopStage = dynamic(() => import("./stage").then(module => module.LaptopStage), { ssr: false });

/** Elegir una falla abre la laptop, ilumina lo que revisaríamos y prepara el mensaje de WhatsApp. */
export function Symptom() {
  const ref = useRef<HTMLElement>(null);
  const near = useNear(ref);
  const [selected, setSelected] = useState<number | null>(null);
  const symptom = selected === null ? null : symptoms[selected];
  const parts = symptom?.parts ?? [];
  const Icon = symptom?.icon;
  return <section ref={ref} id="problemas" className={`${styles.scene} ${styles.lab}`} aria-labelledby="problemas-titulo" data-fixed-scene><div className={styles.frame}>
    {near && <LaptopStage live className={styles.symptomLaptop} effect={symptom?.title}
      wide={symptomPose(parts, true)} tall={symptomPose(parts, false)}
      tags={{ wide: symptomTags(parts, partNames, true), tall: symptomTags(parts, partNames, false) }}
      screen={<MessageScreen key={symptom?.title} icon={Icon && <Icon />}>{symptom?.title ?? "Cuéntanos qué pasa"}</MessageScreen>} />}
    <div className={styles.symptomCopy}>
      <h2 id="problemas-titulo">¿Qué le pasa a tu equipo?</h2>
      <div className={styles.options} role="group" aria-label="Lo que sucede con tu equipo">
        {symptoms.map(({ title, icon: Option }, index) => <button key={title} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}><Option aria-hidden />{title}</button>)}
      </div>
      <div className={styles.answer}>
        <p aria-live="polite">{symptom?.text ?? "Elige una opción y te decimos qué revisaríamos primero."}</p>
        <Cta href={symptom?.href ?? diagnosticUrl}>{symptom ? "Quiero que lo revisen" : "Solicitar diagnóstico"}</Cta>
        <small>La causa se confirma con diagnóstico.</small>
      </div>
    </div>
  </div></section>;
}
