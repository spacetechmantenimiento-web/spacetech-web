"use client";

import Image from "next/image";
import { useRef } from "react";
import { sampleFarewell, trails, views } from "./choreography";
import { useShortScene } from "./use-short-scene";
import styles from "./farewell.module.css";

const box = { wide: { size: "0 0 900 600", from: 560, to: 872, width: 9 }, tall: { size: "0 0 350 350", from: 330, to: 330, width: 6 } };

/** El cohete del logotipo despega y su estela llega hasta los botones, de donde cuelga este dibujo. */
export function Flight() {
  const scene = useRef<HTMLDivElement>(null);
  useShortScene(scene, (progress, view, write, section) => {
    const { trail, rocket, astro } = sampleFarewell(progress, view);
    section.querySelectorAll<SVGPathElement>(`[data-trail="${view}"]`).forEach(path => write(path, "stroke-dashoffset", 1 - trail));
    const ship = section.querySelector<HTMLElement>("[data-rocket]"), host = section.querySelector<HTMLElement>("[data-host]");
    write(ship, "transform", `translate(${rocket.x.toFixed(3)}em,${rocket.y.toFixed(3)}em) rotate(${rocket.turn.toFixed(2)}deg)`);
    write(ship, "opacity", rocket.show);
    write(host, "transform", `translateY(${astro.hop.toFixed(3)}em) rotate(${astro.turn.toFixed(2)}deg)`);
  });
  return <div className={styles.flight} aria-hidden="true">
    <div ref={scene} className={styles.zone} />
    {views.map(view => { const { size, from, to, width } = box[view]; return <svg key={view} data-view={view} viewBox={size}>
      <defs><linearGradient id={`estela-${view}`} gradientUnits="userSpaceOnUse" x1="0" y1={from} x2={to} y2="92"><stop offset=".08" stopColor="#4d8dff" stopOpacity="0" /><stop offset=".6" stopColor="#4d8dff" stopOpacity=".75" /><stop offset="1" stopColor="#fff" /></linearGradient></defs>
      {[width * 2.4, width].map((stroke, index) => <path key={stroke} data-trail={view} d={trails[view].d} pathLength="1" strokeDasharray="1 1.1" fill="none" stroke={`url(#estela-${view})`} strokeWidth={stroke} opacity={index ? 1 : 0.22} />)}
    </svg>; })}
    <Image className={styles.rocket} data-rocket src="/brand/cohete-blanco.webp" alt="" width={341} height={420} sizes="120px" />
  </div>;
}
