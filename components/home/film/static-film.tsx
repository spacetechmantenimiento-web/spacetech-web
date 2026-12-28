"use client";

import { useEffect, useRef } from "react";
import { applyFilm, collectFilm, createWriter, measureLayout } from "./apply";
import { HOLDS } from "./choreography";
import { Film, filmSteps, Steps } from "./film";
import styles from "./static-film.module.css";

/** Movimiento reducido: los mismos cuatro pasos, cada uno quieto en su mejor momento. */
export function StaticFilm() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const write = createWriter();
    const scenes = Array.from(root.children, scene => ({ scene: scene as HTMLElement, film: collectFilm(scene) }));
    const place = () => scenes.forEach(({ scene, film }, index) => {
      if (film.object) applyFilm(write, film, HOLDS[index], measureLayout(film.object, scene.offsetHeight));
    });
    const resize = new ResizeObserver(place);
    resize.observe(root);
    place();
    return () => resize.disconnect();
  }, []);

  return <div ref={ref}>
    {filmSteps.map(({ name, text }, index) => (
      <div key={name} className={styles.scene}>
        <Film />
        <div className={styles.caption}><h2>{name}</h2><p>{text}</p></div>
        <Steps current={index} />
      </div>
    ))}
  </div>;
}
