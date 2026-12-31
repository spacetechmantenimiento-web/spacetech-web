import { ArrowUpRight, CalendarCheck, Clock3, MapPin, MessageCircle } from "lucide-react";
import { appointmentWhatsappUrl, mapsUrl } from "@/components/home/site-data";
import { OfficeScene } from "./scenes";
import { CopyAddress, OfficeMap } from "./visit-actions";
import shared from "./shared.module.css";
import styles from "./visit.module.css";

/** Ubícanos: la ruta de Astro termina en la oficina, con los datos para llegar. */
export function Visit() {
  return <section id="contacto" className={`${shared.track} ${styles.visit}`} aria-labelledby="contacto-titulo" data-short-track data-fixed-scene>
    <div className={`${shared.stage} ${styles.inner}`} data-short-stage>
      <div className={styles.copy}>
        <h2 id="contacto-titulo" className={shared.title}>Visítanos en nuestra oficina.</h2>
        <p className={shared.lead}>Atendemos con cita previa para brindarte un servicio rápido, personalizado y seguro.</p>
      </div>
      <div className={styles.place}>
        <div className={styles.scene}><OfficeScene /></div>
        <div className={styles.card} data-card>
          <address>
            <p><MapPin aria-hidden /><span data-address><strong>Eje 1 Nte. 135</strong> Moctezuma 2da Secc, Venustiano Carranza, 15530, CDMX</span></p>
            <p><Clock3 aria-hidden /><span><strong>Lunes a viernes</strong> 9:00 a 19:00</span></p>
            <p className={styles.notice}><CalendarCheck aria-hidden /><span>Únicamente con cita previa</span></p>
          </address>
          <OfficeMap />
        </div>
      </div>
      <div className={styles.actions}>
        <a className={shared.button} href={appointmentWhatsappUrl} target="_blank" rel="noreferrer"><MessageCircle aria-hidden />Agendar cita</a>
        <a className={shared.button} data-kind="linea" href={mapsUrl} target="_blank" rel="noreferrer">Cómo llegar<ArrowUpRight aria-hidden /></a>
        <CopyAddress />
      </div>
    </div>
  </section>;
}
