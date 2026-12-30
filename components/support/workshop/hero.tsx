import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { Space } from "@/components/home/film/film";
import { diagnosticUrl } from "../support-data";
import { Bench } from "./bench";
import styles from "./bench.module.css";

/** Portada "El taller de Astro". El texto va primero en el HTML: es lo primero que se lee y se enfoca. */
export function Hero() {
  return <section id="inicio" className={styles.hero}><Space /><div className={styles.frame}>
    <div className={styles.copy}>
      <p className={styles.eyebrow}>Soporte técnico · CDMX</p>
      <h1><span>Tu equipo vuelve </span><span>a funcionar </span><span>como debe.</span></h1>
      <p className={styles.lead}><span>Diagnóstico, reparación y mantenimiento </span><span>de laptops y PCs. Vuelve a trabajar, </span><span>estudiar, crear o jugar.</span></p>
      <div className={styles.actions}><a href={diagnosticUrl} target="_blank" rel="noreferrer">Solicitar diagnóstico<ArrowUpRight aria-hidden /></a><a href="#problemas">Elegir mi falla<ArrowDown aria-hidden /></a></div>
      <p className={styles.location}><MapPin aria-hidden />Oficina en Venustiano Carranza · Con cita previa</p>
    </div>
    <Bench />
  </div></section>;
}
