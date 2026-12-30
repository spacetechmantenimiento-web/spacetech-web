import type { ReactNode } from "react";
import styles from "./solids.module.css";

/** Caja en 3D con las esquinas verticales biseladas. Mide --w, --h y --d; se apoya en el piso. */
export function Box({ className = "", front, side, top }: { className?: string; front?: ReactNode; side?: ReactNode; top?: ReactNode }) {
  return <div className={`${styles.box} ${className}`}>
    <span className={styles.right}>{side}</span>
    <span className={styles.bevelLeft} /><span className={styles.bevelRight} />
    <span className={styles.top}>{top}</span>
    <span className={styles.front}>{front}</span>
  </div>;
}

/** Un número que rueda cuando se registra la venta. */
export function Roll({ from, to }: { from: ReactNode; to: ReactNode }) {
  return <span className={styles.roll}><span data-s="roll"><b>{from}</b><b>{to}</b></span></span>;
}

/** Placa redondeada con canto: la misma superficie de la película de portada. */
export function Slab({ className = "", slices = 4, name, children }: { className?: string; slices?: number; name?: string; children?: ReactNode }) {
  return <div className={`${styles.slab} ${className}`} data-s={name}>
    {Array.from({ length: slices }, (_, index) => <i key={index} className={styles.slice} style={{ transform: `translateZ(${-(index + 1) * 0.42}em)` }} />)}
    {children}
  </div>;
}
