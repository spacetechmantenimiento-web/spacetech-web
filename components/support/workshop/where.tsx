"use client";

import dynamic from "next/dynamic";
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { places } from "./place-data";
import { useNear } from "./use-near";
import sections from "./sections.module.css";
import styles from "./places.module.css";

const PlaceArt = dynamic(() => import("./places").then(module => module.PlaceArt), { ssr: false });

/** Cuatro maneras de atenderte, unidas por una misma ruta que se dibuja una sola vez al llegar. */
export function Where() {
  const ref = useRef<HTMLElement>(null), row = useRef<HTMLDivElement>(null);
  const near = useNear(ref);
  const seen = useNear(row, "0px 0px -25% 0px");
  return <section ref={ref} id="a-domicilio" className={`${sections.lab} ${sections.where}`} aria-labelledby="lugares-titulo">
    <h2 id="lugares-titulo">Donde lo necesites</h2>
    <div ref={row} className={styles.row} data-seen={seen}>
      <i className={styles.ground} aria-hidden="true" />
      {places.map(({ id, name, text, cta, href }) => <article key={id} className={styles.place} data-place={id}>
        <div className={styles.view} aria-hidden="true">{near && <PlaceArt id={id} />}</div>
        <div className={styles.info}>
          <h3>{name}</h3><p>{text}</p>
          <a href={href} target="_blank" rel="noreferrer">{cta}<ArrowUpRight aria-hidden /></a>
        </div>
      </article>)}
    </div>
    <p className={styles.note}>CDMX · Cobertura sujeta a confirmación. Algunos diagnósticos o reparaciones requieren traslado o trabajo adicional.</p>
  </section>;
}
