import { ArrowUpRight, Code2, Lightbulb, UserRoundCheck, Wrench, type LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";
import { businessWhatsappUrl } from "@/components/home/site-data";
import { AboutScene } from "./scenes";
import { sampleAbout, type View } from "./choreography";
import shared from "./shared.module.css";
import styles from "./about.module.css";

/** Los cuatro puntos, en el orden en que se conectan. */
const modules: { name: string; icon: LucideIcon; hangs?: boolean }[] = [
  { name: "Soporte continuo", icon: Wrench }, { name: "Asesoría tecnológica", icon: Lightbulb },
  { name: "Desarrollo digital", icon: Code2, hangs: true }, { name: "Seguimiento personalizado", icon: UserRoundCheck, hangs: true }
];
const place = (index: number) => Object.fromEntries((["wide", "tall"] as View[]).map(view => { const { label } = sampleAbout(1, view).modules[index]; return [`--${view}`, `translate(${label.x.toFixed(2)}em,${label.y.toFixed(2)}em)`]; })) as CSSProperties;

/** Nosotros: un negocio al centro y las cuatro maneras en que lo acompañamos, en su órbita. Los textos vienen en el HTML; el dibujo llega después. */
export function About() {
  return <section id="nosotros" className={`${shared.track} ${styles.about}`} aria-labelledby="nosotros-titulo" data-short-track data-fixed-scene>
    <div className={`${shared.stage} ${styles.inner}`} data-short-stage>
      <div className={styles.copy}>
        <h2 id="nosotros-titulo" className={shared.title}>Tu departamento tecnológico externo.</h2>
        <p className={shared.lead}>Nos encargamos de distintas necesidades tecnológicas sin que tengas que construir un departamento interno completo. Un equipo cercano, flexible y listo para acompañar tu operación.</p>
        <a className={`${shared.button} ${styles.action}`} href={businessWhatsappUrl} target="_blank" rel="noreferrer">Hablar de mi negocio<ArrowUpRight aria-hidden /></a>
      </div>
      <div className={styles.scene}>
        <AboutScene />
        <ul className={styles.object}>{modules.map(({ name, icon: Icon, hangs }, index) => <li key={name} className={styles.module} data-module data-hangs={hangs} style={place(index)}><span><i aria-hidden="true"><Icon /></i>{name}</span></li>)}</ul>
      </div>
    </div>
  </section>;
}
