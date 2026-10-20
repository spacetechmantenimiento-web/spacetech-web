"use client";

import { useInView, useReducedMotion } from "framer-motion";
import { Cpu } from "lucide-react";
import { useId, useRef } from "react";
import { diagnosticOrbitLegs, diagnosticOrbitRoute, diagnosticOrbitZones } from "./desktop-diagnostic-orbit";
import { useDesktopDiagnosticOrbit } from "./use-desktop-diagnostic-orbit";
import styles from "./desktop-diagnostic-visual.module.css";

const routes = "M212 110h61v34h61M411 144h39V87h43M372 183v43h93M334 159h-66v68h-55";

function OrbitalCore({ id, layer }: { id: string; layer: "front" | "back" }) {
  const key = `${id}-${layer}`;
  return <div className={styles.orbitalCore} data-orbit-core={layer}>
    <svg viewBox="-35 -35 70 70" className={styles.orbGraphic}>
      <defs>
        <radialGradient id={`${key}-halo`}><stop stopColor="#b6f6ff" stopOpacity=".65" /><stop offset=".25" stopColor="#64d5ff" stopOpacity=".28" /><stop offset="1" stopColor="#329ff0" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${key}-light`} cx=".35" cy=".3"><stop stopColor="#fff" /><stop offset=".35" stopColor="#c5faff" /><stop offset="1" stopColor="#4fbbf4" /></radialGradient>
        <linearGradient id={`${key}-tail`}><stop stopColor="#7cdbff" stopOpacity="0" /><stop offset="1" stopColor="#c4f7ff" stopOpacity=".8" /></linearGradient>
      </defs>
    <g className={styles.orbTailRotation}><path d="M-34 1Q-19-2-8 0" stroke={`url(#${key}-tail)`} className={styles.orbTail} /></g>
    <circle r="35" fill={`url(#${key}-halo)`} className={styles.orbHalo} />
    <circle r="15" className={styles.orbRing} />
    <circle r="7" fill={`url(#${key}-light)`} className={styles.orbBody} />
    <circle r="2.5" className={styles.orbPoint} />
    <path d="M-22 0h-6m56 0h-6M0-22v-6m0 56v-6" className={styles.orbTicks} />
    <path d="M-24-21h48" className={styles.orbScan} data-desktop-scan={layer === "front" ? "" : undefined} />
    </svg>
  </div>;
}

export function DesktopDiagnosticVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const entered = useInView(ref, { once: true, amount: .15 });
  const visible = useInView(ref, { amount: .1, margin: "40px 0px" });
  const reduced = useReducedMotion();
  useDesktopDiagnosticOrbit(ref, visible, reduced);
  const id = `desktop-${useId().replace(/:/g, "")}`;
  return <div ref={ref} className={styles.scene} data-desktop-diagnostic data-entered={entered} data-visible={visible} data-ready="false" data-orbit-state="pending" data-orbit-progress="0" aria-hidden="true">
    <div className={`${styles.depthLayer} ${styles.backLayer}`} data-desktop-depth="back"><OrbitalCore id={id} layer="back" /></div>
    <svg viewBox="0 0 760 660" className={styles.diagram} data-desktop-depth="device">
      <defs>
        <radialGradient id={`${id}-atmosphere`}><stop stopColor="#1778ba" stopOpacity=".35" /><stop offset=".5" stopColor="#135386" stopOpacity=".17" /><stop offset="1" stopColor="#135386" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}-floor`}><stop stopColor="#2b92bf" stopOpacity=".25" /><stop offset=".6" stopColor="#14628b" stopOpacity=".09" /><stop offset="1" stopColor="#14628b" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#32617c" /><stop offset=".2" stopColor="#18384f" /><stop offset=".7" stopColor="#091a2a" /><stop offset="1" stopColor="#1b3c52" /></linearGradient>
        <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#9fdbef" stopOpacity=".85" /><stop offset=".35" stopColor="#568da8" stopOpacity=".4" /><stop offset=".65" stopColor="#87c3dc" stopOpacity=".35" /><stop offset="1" stopColor="#c6f0fa" stopOpacity=".85" /></linearGradient>
        <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#17405a" /><stop offset=".55" stopColor="#264e66" /><stop offset="1" stopColor="#081722" /></linearGradient>
        <linearGradient id={`${id}-screen`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#09243b" /><stop offset=".5" stopColor="#0a304c" /><stop offset="1" stopColor="#050f20" /></linearGradient>
        <radialGradient id={`${id}-energy`}><stop stopColor="#b5f1ff" stopOpacity=".55" /><stop offset=".2" stopColor="#389fd1" stopOpacity=".32" /><stop offset=".58" stopColor="#197bb7" stopOpacity=".12" /><stop offset="1" stopColor="#197bb7" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#16364a" /><stop offset=".28" stopColor="#416d85" /><stop offset=".48" stopColor="#789caf" /><stop offset=".63" stopColor="#365b72" /><stop offset="1" stopColor="#102b40" /></linearGradient>
        <linearGradient id={`${id}-chin`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#416f87" /><stop offset="1" stopColor="#1b3a50" /></linearGradient>
        <linearGradient id={`${id}-reflection`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#b6efff" stopOpacity=".11" /><stop offset=".45" stopColor="#9bdbff" stopOpacity=".015" /><stop offset="1" stopColor="#9bdbff" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}-panel`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#1c4e6e" stopOpacity=".94" /><stop offset="1" stopColor="#0a2136" stopOpacity=".95" /></linearGradient>
        <radialGradient id={`${id}-chip`}><stop stopColor="#3b89ad" /><stop offset="1" stopColor="#173d58" /></radialGradient>
        {diagnosticOrbitLegs.map((leg, index) => <path key={index} d={leg.path} data-orbit-segment />)}
        <clipPath id={`${id}-viewport`}><path d="M0 0h434v231H0Z" /></clipPath>
      </defs>

      <g>
        <ellipse cx="400" cy="312" rx="352" ry="285" fill={`url(#${id}-atmosphere)`} className={styles.atmosphere} />
        <g className={styles.orbits}>
          <ellipse cx="388" cy="336" rx="327" ry="133" transform="rotate(-24 388 336)" />
          <path d="M151 178C257 24 572 66 666 300" className={styles.highOrbit} />
          <path d="M109 445C168 539 436 579 619 464" />
          <circle cx="649" cy="243" r="3" /><circle cx="156" cy="444" r="2" />
        </g>
        <path d={diagnosticOrbitRoute} className={styles.orbitRoute} />
      </g>
      <ellipse cx="397" cy="580" rx="259" ry="47" fill={`url(#${id}-floor)`} className={styles.floorLight} />
      <ellipse cx="397" cy="579" rx="160" ry="16" className={styles.floorRing} />

      <g>
        <g className={styles.deviceReveal}>
          <path d="M178 122L615 162Q630 164 630 180V425Q630 443 613 442L161 401Q145 400 145 384V137Q145 121 161 121Z" fill={`url(#${id}-side)`} className={styles.rearShell} />
          <path d="M616 169L630 179V425Q630 443 613 442L600 438Q615 438 615 423Z" fill={`url(#${id}-side)`} className={styles.sideWall} />
          <path d="M160 132L600 172Q615 173 615 189V422Q615 438 599 437L153 397Q138 396 138 381V148Q138 131 160 132Z" fill={`url(#${id}-body)`} stroke={`url(#${id}-edge)`} className={styles.body} />
          <path d="M155 150L601 190V399L155 359Z" fill={`url(#${id}-screen)`} className={styles.screenFrame} />
          <path d="M139 373L615 416V422Q615 438 599 437L153 397Q138 396 138 381Z" fill={`url(#${id}-chin)`} className={styles.chin} />
          <path d="M160 132L600 172Q615 173 615 189V422Q615 438 599 437L153 397Q138 396 138 381V148Q138 131 160 132Z" pathLength="1" stroke={`url(#${id}-edge)`} className={styles.outline} data-desktop-outline />
          <circle cx="379" cy="162" r="2" className={styles.camera} />
          <path d="M356 409l23 2" className={styles.signature} />
          <path d="M346 415L399 420L409 514L337 508Z" fill={`url(#${id}-metal)`} className={styles.stand} data-desktop-stand />
          <path d="M337 508L273 540Q270 544 278 545L445 560L486 541L409 514Z" fill={`url(#${id}-metal)`} className={styles.foot} />
          <path d="M273 540v7l172 15 41-18v-3M445 560v2" className={styles.footEdge} />
          <path d="M349 430l4 65m47-70 7 78M281 541l164 15 33-15" className={styles.metalHighlight} />
        </g>

        {/* A fixed screen projection keeps light, reticles and scan on the same glass plane. */}
        <g transform="matrix(1 .09 0 .9 161 155)" data-desktop-projection>
          <g clipPath={`url(#${id}-viewport)`}>
            <g className={styles.screenReveal}>
              <ellipse cx="221" cy="128" rx="211" ry="169" fill={`url(#${id}-energy)`} className={styles.screenLight} />
              <path d="M37 22h360v185H37Z" className={styles.screenReticle} />
              <path d="M37 48V22h26m308 0h26v26M37 181v26h26m308 0h26v-26" className={styles.reticleCorners} />
              <path d="M8 116h418M221 0v231" className={styles.screenGrid} />
              <g transform="translate(-151 -31)">
                <path d={routes} pathLength="1" className={styles.routes} />
                <path d={routes} pathLength="1" className={styles.signal} data-desktop-flow />
              </g>
              <g className={styles.unstableRoutes}><path d="M61 86h48l9 9h19m23 9h27M298 58v20l-8 8v14m0 15v12M69 190h39l12-9h28" /></g>
              <g className={styles.analysisRing}>
                <circle cx="221" cy="124" r="87" className={styles.ringTrack} />
                <circle cx="221" cy="124" r="76" className={styles.ringGlow} />
                <path d="M146 124a75 75 0 0 1 111-66M296 124a75 75 0 0 1-111 66" className={styles.ringLight} />
                <circle cx="221" cy="124" r="63" className={styles.innerRing} />
              </g>
              <g className={`${styles.core} ${styles.diagnosticZone}`} data-desktop-module="hardware" data-diagnostic-zone="hardware">
                <rect x="180" y="78" width="82" height="82" rx="12" className={styles.zoneFocus} />
                <path d="M191 95l31-11 30 16v43l-31 14-30-17Z" className={styles.chipDepth} />
                <rect x="190" y="88" width="62" height="62" rx="10" fill={`url(#${id}-chip)`} className={styles.corePlate} />
                <rect x="196" y="94" width="50" height="50" rx="6" className={styles.coreInset} />
                <Cpu x="204" y="102" width="34" height="34" strokeWidth={1.1} />
                <path d="M205 81v7m16-7v7m16-7v7m-32 62v7m16-7v7m16-7v7M183 103h7m-7 16h7m-7 16h7m62-32h7m-7 16h7m-7 16h7" className={styles.pins} />
                <text x="221" y="181" textAnchor="middle" className={styles.hardwareLabel}>HARDWARE</text>
              </g>
              <g className={styles.screenNodes}><circle cx="62" cy="79" r="3" /><circle cx="299" cy="56" r="3" /><circle cx="314" cy="195" r="3" /><circle cx="62" cy="196" r="3" /></g>
              <path d="M0 0h255L76 231H0Z" fill={`url(#${id}-reflection)`} className={styles.reflection} />
            </g>
          </g>
        </g>
      </g>

      <g>
        <g className={styles.panelReveal}>
          <g className={styles.panelFloat} data-desktop-panel="memory">
            <path d="M56 323l166 15v112L56 435Z" className={styles.panelShadow} />
            <path d="M48 314l166 15v112L48 426Z" fill={`url(#${id}-panel)`} className={styles.panelSurface} />
            <path d="M48 314l166 15M48 314v112" className={styles.panelRim} />
            <g transform="matrix(1 .09 0 1 65 337)">
              <g className={styles.diagnosticZone} data-desktop-module="ram" data-diagnostic-zone="ram">
                <rect x="-6" y="-19" width="143" height="40" rx="3" className={styles.zoneFocus} />
                <text x="0" y="0">RAM</text><path d="M77-11h46v22H77Zm6 5h11v10H83zm18 0h15v10h-15Z" className={styles.panelModule} />
              </g>
              <path d="M0 19h131" className={styles.panelDivider} />
              <g className={styles.diagnosticZone} data-desktop-module="ssd" data-diagnostic-zone="ssd"><rect x="-6" y="26" width="143" height="38" rx="3" className={styles.zoneFocus} /><text x="0" y="48">SSD</text><path d="M77 32h46v24H77Zm7 6h10v12H84zm17 0h14v12h-14Z" className={styles.panelModule} /></g>
            </g>
            <circle cx="198" cy="420" r="2" className={styles.panelNode} />
          </g>
        </g>
        <g className={`${styles.panelReveal} ${styles.systemReveal}`}>
          <g className={styles.panelFloat} data-desktop-panel="system">
            <path d="M539 131l171 15v92l-171-15Z" className={styles.panelShadow} />
            <path d="M531 123l171 15v92l-171-15Z" fill={`url(#${id}-panel)`} className={styles.panelSurface} />
            <path d="M531 123l171 15M531 123v92" className={styles.panelRim} />
            <g transform="matrix(1 .09 0 1 549 151)"><g className={styles.diagnosticZone} data-desktop-module="system" data-diagnostic-zone="system">
              <rect x="-6" y="-19" width="147" height="76" rx="3" className={styles.zoneFocus} />
              <text x="0" y="0">SYSTEM</text><circle cx="132" cy="-5" r="2" className={styles.panelNode} />
              <path d="M2 29h23l9-13 16 31 16-22 12 8h48" className={styles.systemIrregular} /><path d="M2 29h23l9-5 16 10 16-7 12 2h48" className={styles.systemTrace} />
              <path d="M2 50h126" className={styles.panelDivider} />
            </g></g>
          </g>
        </g>
        <g className={`${styles.panelReveal} ${styles.coolingReveal}`}>
          <g className={styles.panelFloat} data-desktop-panel="cooling">
            <path d="M525 410l187 17v96l-187-17Z" className={styles.panelShadow} />
            <path d="M517 402l187 17v96l-187-17Z" fill={`url(#${id}-panel)`} className={styles.panelSurface} />
            <path d="M517 402l187 17M517 402v96" className={styles.panelRim} />
            <g transform="matrix(1 .09 0 1 535 430)"><g className={styles.diagnosticZone} data-desktop-module="cooling" data-diagnostic-zone="cooling">
              <rect x="-6" y="-19" width="162" height="80" rx="3" className={styles.zoneFocus} />
              <text x="0" y="0" className={styles.coolingLabel}>REFRIGERACIÓN</text>
              <circle cx="23" cy="36" r="18" className={styles.coolingRing} /><circle cx="23" cy="36" r="11" className={styles.coolingInner} /><circle cx="23" cy="36" r="3" className={styles.panelNode} />
              <path d="M62 27h76m-76 9h53m-53 9h65" className={styles.airflow} />
            </g></g>
          </g>
        </g>
      </g>
    </svg>
    <svg viewBox="0 0 760 660" className={styles.connectionOverlay}><g className={styles.panelConnections}>{diagnosticOrbitZones.map(zone => <path key={zone.id} d={zone.link} pathLength="1" data-orbit-link={zone.id} />)}</g></svg>
    <div className={styles.depthLayer} data-desktop-depth="front"><OrbitalCore id={id} layer="front" /></div>
  </div>;
}
