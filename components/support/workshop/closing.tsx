"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef } from "react";
import { Space } from "@/components/home/film/film";
import { supportWhatsapp } from "../support-data";
import { Cta } from "./cta";
import { useNear } from "./use-near";
import styles from "./closing.module.css";

const OrbitLaptop = dynamic(() => import("./orbit-laptop").then(module => module.OrbitLaptop), { ssr: false });

/** Cierre: la laptop reparada recorre la órbita y se detiene, encendida, junto a Astro. */
export function Closing() {
  const ref = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null);
  const near = useNear(ref);
  const seen = useNear(stage, "0px 0px -35% 0px");
  return <section ref={ref} id="contacto-soporte" className={styles.closing} aria-labelledby="cierre-titulo" data-support-scene>
    <Space />
    <div className={styles.copy}>
      <h2 id="cierre-titulo">Haz que tu equipo vuelva a estar en órbita.</h2>
      <p>Cuéntanos qué sucede o qué te gustaría mejorar. Encontramos el siguiente paso contigo.</p>
      <Cta href={supportWhatsapp("Hola SpaceTech, quiero hablar con un técnico sobre mi equipo.")}>Hablar con un técnico</Cta>
      <small>Diagnóstico, reparación o una PC a tu medida.</small>
    </div>
    <div ref={stage} className={styles.stage} data-seen={seen} aria-hidden="true">
      <div className={styles.orbit}>
        <i className={styles.path} />
        <div className={`${styles.arm} ${styles.laptopArm}`}><div className={styles.float}>{near && <OrbitLaptop />}</div></div>
        <div className={`${styles.arm} ${styles.astroArm}`}><Image className={styles.astro} src="/brand/astro-frente.webp" alt="" width={763} height={1261} sizes="200px" /></div>
      </div>
    </div>
  </section>;
}
