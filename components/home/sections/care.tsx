import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Space } from "@/components/home/film/film";
import type { CareCard } from "./care-art";
import { CareCards } from "./care-cards";
import { CareCardScene, CareScene } from "./scenes";
import shared from "./shared.module.css";
import styles from "./care.module.css";

const cards: { id: CareCard; name: string; text: string; href: string }[] = [
  { id: "reparacion", name: "Reparación y mantenimiento", text: "¿Tu equipo falla o está lento?", href: "/soporte-tecnico" },
  { id: "armado", name: "Armado de PC", text: "Una computadora según tu uso.", href: "/soporte-tecnico#pc-a-tu-medida" },
  { id: "domicilio", name: "A domicilio y negocios", text: "Te atendemos donde lo necesites.", href: "/soporte-tecnico#a-domicilio" }
];

/** Soporte y PC: la puerta de entrada a Tech Care. */
export function Care() {
  return <section id="soporte" className={styles.care} aria-labelledby="soporte-titulo" data-fixed-scene="wide">
    <Space />
    <div className={styles.inner}>
      <h2 id="soporte-titulo" className={`${shared.title} ${styles.title}`}>También cuidamos tus equipos.</h2>
      <div className={styles.scene}><CareScene /></div>
      <CareCards className={styles.cards}>
        {cards.map(({ id, name, text, href }) => <li key={id}><Link href={href} className={styles.card}>
          <span className={styles.words}><strong>{name}</strong><span>{text}</span><i aria-hidden="true"><ArrowRight /></i></span>
          <span className={styles.tile} aria-hidden="true"><CareCardScene id={id} /></span>
        </Link></li>)}
      </CareCards>
    </div>
  </section>;
}
