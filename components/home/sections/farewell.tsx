import Image from "next/image";
import { ArrowUpRight, Mail } from "lucide-react";
import { Space } from "@/components/home/film/film";
import { whatsappUrl } from "@/components/home/site-data";
import { Flight } from "./farewell-flight";
import shared from "./shared.module.css";
import styles from "./farewell.module.css";

/** Cierre: de vuelta al espacio. El cohete del logotipo sale del planeta y su estela llega hasta el botón. */
export function Farewell() {
  return <section id="cierre" className={`${shared.track} ${styles.farewell}`} aria-labelledby="cierre-inicio-titulo" data-short-track data-fixed-scene>
    <div className={`${shared.stage} ${styles.stage}`} data-short-stage>
    <Space />
    <div className={styles.copy}>
      <h2 id="cierre-inicio-titulo" className={shared.title}>Pongamos tu tecnología en órbita.</h2>
      <p className={shared.lead}>Cuéntanos qué necesita tu equipo o negocio. Nosotros trazamos la ruta.</p>
      <div className={styles.actions}>
        <Flight />
        <a className={shared.button} href={whatsappUrl} target="_blank" rel="noreferrer">Hablar con SpaceTech<ArrowUpRight aria-hidden /></a>
        <a className={shared.button} data-kind="linea" href="mailto:contacto@spacetech.com.mx"><Mail aria-hidden />Enviar correo</a>
      </div>
    </div>
    <Image className={styles.astro} data-host src="/brand/astro-frente.webp" alt="" width={763} height={1261} sizes="200px" />
    </div>
  </section>;
}
