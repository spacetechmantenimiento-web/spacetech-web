"use client";

import { useCallback, useRef } from "react";
import Image from "next/image";
import { Laptop } from "@/components/support/workshop/laptop";
import { PlaceArt } from "@/components/support/workshop/places";
import { symptomPose } from "@/components/support/workshop/poses";
import { ListScreen, OffScreen, VerifiedScreen } from "@/components/support/workshop/screens";
import { LaptopStage } from "@/components/support/workshop/stage";
import { Tower } from "@/components/support/workshop/tower";
import { useSeen } from "./use-short-scene";
import styles from "./care.module.css";

export type CareCard = "reparacion" | "armado" | "domicilio";
const fanOut = symptomPose(["ventilador"], true);
/** La torre enciende cuando el haz termina su pasada. */
const LIGHTS_MS = 2500;
const checks = [{ text: "Temperatura" }, { text: "Memoria" }, { text: "Disco" }, { text: "Batería" }];

/** Astro entre la laptop y la torre. Cada equipo tiene su propia escena 3D: Safari se equivoca al ordenar muchas caras juntas. */
export function CareArt() {
  const scene = useRef<HTMLDivElement>(null);
  const turnOn = useCallback((section: HTMLElement) => {
    section.dataset.lights = "false";
    const timer = setTimeout(() => { section.dataset.lights = "true"; }, LIGHTS_MS);
    return () => clearTimeout(timer);
  }, []);
  useSeen(scene, turnOn);
  return <div ref={scene} className={styles.scenery}>
    <svg className={styles.pad} viewBox="0 0 860 236"><defs><linearGradient id="care-pad" x2="1" y2="1"><stop stopColor="#2a62cf" /><stop offset="1" stopColor="#0c2f7d" /></linearGradient></defs>
      <ellipse cx="430" cy="130" rx="426" ry="102" fill="#061641" /><ellipse cx="430" cy="106" rx="426" ry="102" fill="url(#care-pad)" /><ellipse cx="430" cy="106" rx="424" ry="100" fill="none" stroke="#7eb0ff" strokeWidth="3" /><ellipse cx="430" cy="106" rx="344" ry="78" fill="none" stroke="#7eb0ff" strokeWidth="2" strokeDasharray="10 14" opacity=".55" />
    </svg>
    <Image className={styles.astro} src="/brand/astro-tecnico.webp" alt="" width={946} height={1385} sizes="(min-width: 1100px) 260px, 34vw" />
    <div className={`${styles.view} ${styles.laptopView}`}><div className={styles.laptop}><i className={styles.under} /><Laptop screen={<><ListScreen title="Revisión" rows={checks} /><div className={styles.off}><OffScreen /></div></>} /></div>
      {/* El haz va en su propia escena 3D: si comparte la de la laptop, cruza la pantalla y Safari la dibuja de espaldas. */}
      <div className={styles.laptop}><i className={styles.beam} /></div>
    </div>
    <div className={`${styles.view} ${styles.towerView}`}><div className={styles.tower}><i className={styles.under} /><Tower purpose="trabajo" /></div></div>
  </div>;
}

/** Lo que demuestra cada tarjeta. */
export function CareCardArt({ id }: { id: CareCard }) {
  return <span className={styles.art} data-art={id}>
    {id === "reparacion" && <LaptopStage wide={fanOut} tall={fanOut} screen={<><OffScreen /><div className={styles.on}><VerifiedScreen /></div></>} className={styles.cardLaptop} />}
    {id === "armado" && <span className={`${styles.view} ${styles.cardTower}`}><span className={styles.tower}><i className={styles.under} /><Tower purpose="trabajo" /></span></span>}
    {id === "domicilio" && <><i className={styles.route}><b /></i><span className={`${styles.view} ${styles.cardHouse}`}><PlaceArt id="domicilio" /></span><span className={`${styles.view} ${styles.cardBusiness}`}><PlaceArt id="negocios" /></span></>}
  </span>;
}
