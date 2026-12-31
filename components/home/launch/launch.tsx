import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Captions, Film, Space, Steps } from "@/components/home/film/film";
import { quoteWhatsappUrl } from "@/components/home/site-data";
import { LaunchController } from "./launch-controller";
import styles from "./launch.module.css";

/** Sin JavaScript no hay recorrido: se ven la portada y los cuatro pasos como texto. */
const noScript = `[data-launch]{height:auto!important}[data-launch-stage]{position:relative!important;height:auto!important}[data-launch-hero]{position:relative!important;height:100svh!important;min-height:40rem}[data-launch-space]{bottom:auto!important;height:max(100svh,40rem)!important}[data-launch-inside]{position:relative!important;height:auto!important;opacity:1!important}[data-launch-camera],[data-launch-hud],[data-launch-skip]{display:none!important}[data-launch-captions]{position:static!important;gap:2.5rem;padding:4rem 1.5rem}[data-launch-caption]{grid-area:auto!important;opacity:1!important;transform:none!important}[data-launch-frame]{position:static!important;height:auto!important;container-type:normal!important}`;

export function Launch() {
  return (
    <LaunchController className={styles.launch} skipClassName={styles.skip}>
      <noscript><style>{noScript}</style></noscript>
      <div className={styles.stage} data-launch-stage>
        <Space />
        <div className={styles.frame} data-launch-hero>
          <div className={styles.astro} data-launch-astro>
            <div className={styles.astroTilt}>
              <div className={styles.astroFloat}>
                <Image className={styles.astroImage} src="/brand/astro-frente.webp" alt="Astro, la mascota astronauta de SpaceTech" width={763} height={1261} sizes="(min-width: 640px) 763px, 120vw" priority />
              </div>
            </div>
            <div className={styles.intro} aria-hidden="true">
              <Image className={styles.arcTop} src="/brand/arco-superior.webp" alt="" width={720} height={570} unoptimized priority />
              <Image className={styles.arcBottom} src="/brand/arco-inferior.webp" alt="" width={720} height={570} unoptimized priority />
              <Image className={styles.introRocket} src="/brand/cohete-blanco.webp" alt="" width={320} height={389} unoptimized priority />
            </div>
          </div>

          <div className={styles.copy}>
            <p className={styles.eyebrow}>SpaceTech · Ingeniería Digital</p>
            <h1 id="launch-title">Construimos el sistema que tu negocio necesita.</h1>
            <p className={styles.lead}>Sistemas, sitios web y software a medida. Desarrollados en Ciudad de México.</p>
            <div className={styles.actions}>
              <a href={quoteWhatsappUrl} target="_blank" rel="noreferrer" className="primary-action">Cotizar mi proyecto <ArrowUpRight className="size-5" aria-hidden /></a>
              <a href="#servicios" className={`secondary-action ${styles.explore}`}>Ver lo que construimos <ArrowDown className="size-5" aria-hidden /></a>
            </div>
          </div>
        </div>

        <span className={styles.bloom} data-launch-bloom aria-hidden="true" />
        <div className={styles.inside} data-launch-inside>
          <div className={styles.frame} data-launch-frame>
            <div className={styles.camera} data-launch-camera><Film /></div>
            <Captions />
            <div data-launch-hud><Steps /></div>
          </div>
        </div>
        <div className={styles.glass} data-launch-glass aria-hidden="true"><i className={styles.shine} /><i className={styles.sweep} /></div>
      </div>
    </LaunchController>
  );
}
