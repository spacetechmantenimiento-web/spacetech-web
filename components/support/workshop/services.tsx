"use client";

import dynamic from "next/dynamic";
import { Check, Database } from "lucide-react";
import { useRef, useState } from "react";
import { devices, diagnosticUrl, supportServices, supportWhatsapp } from "../support-data";
import { Cta } from "./cta";
import { servicePose, servicePoses, serviceTags } from "./poses";
import { ListScreen, OffScreen } from "./screens";
import { useNear } from "./use-near";
import styles from "./sections.module.css";

const LaptopStage = dynamic(() => import("./stage").then(module => module.LaptopStage), { ssr: false });
const short = ["Diagnóstico", "Preventivo", "Correctivo", "Actualización", "Software"];

/** Cinco servicios, una laptop: al elegir uno, la misma ilustración lo demuestra. */
export function Services() {
  const ref = useRef<HTMLElement>(null);
  const near = useNear(ref);
  const [selected, setSelected] = useState(0);
  const { name, intro, items } = supportServices[selected];
  const pose = servicePoses[selected];
  return <section ref={ref} id="servicios-soporte" className={styles.services} aria-labelledby="servicios-titulo">
    <div className={`${styles.scene} ${styles.lab} ${styles.mirror}`} data-fixed-scene><div className={styles.frame}>
      {near && <LaptopStage live className={styles.serviceLaptop} effect={pose} wide={servicePose(pose, true)} tall={servicePose(pose, false)}
        tags={{ wide: serviceTags(pose, true), tall: serviceTags(pose, false) }}
        screen={pose === "software" ? <ListScreen title="Puesta a punto" rows={[{ text: "Programas instalados" }, { text: "Controladores revisados" }, { text: "Sistema configurado" }]} /> : <OffScreen />} />}
      <div className={styles.serviceCopy}>
        <h2 id="servicios-titulo">Lo que hacemos por tu equipo</h2>
        <div className={styles.pills} role="group" aria-label="Servicios de soporte">
          {short.map((label, index) => <button key={label} type="button" aria-pressed={index === selected} aria-label={supportServices[index].name} onClick={() => setSelected(index)}>{label}</button>)}
        </div>
        <div className={styles.serviceDetail} aria-live="polite">
          <h3>{name}</h3><p>{intro}</p>
          <ul>{items.map(item => <li key={item}><Check aria-hidden />{item}</li>)}</ul>
        </div>
        <Cta href={supportWhatsapp(`Hola SpaceTech, me interesa el servicio de ${name.toLowerCase()} para mi equipo.`)}>Quiero este servicio</Cta>
      </div>
    </div></div>
    <div className={styles.after}>
      <div className={styles.backup}><Database aria-hidden />
        <div><h3>Tu información también importa.</h3><p>Evaluamos respaldo o recuperación cuando sea viable. La posibilidad de recuperar archivos depende del estado del almacenamiento y no puede garantizarse.</p><a href={diagnosticUrl} target="_blank" rel="noreferrer">Consultar mi equipo</a></div>
      </div>
      <div className={styles.devices}>
        <h3>Equipos que atendemos</h3>
        <ul>{devices.map(({ name: device, icon: Icon, description }) => <li key={device}><Icon aria-hidden /><strong>{device}</strong><span>{description}</span></li>)}</ul>
      </div>
      <p className={styles.fine}>La solución, los componentes y el costo se definen después del diagnóstico. No todos los equipos admiten las mismas reparaciones o actualizaciones.</p>
    </div>
  </section>;
}
