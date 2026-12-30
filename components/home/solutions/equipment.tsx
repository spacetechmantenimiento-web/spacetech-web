import type { ReactNode } from "react";
import { Cap, Mug, Shirt } from "../film/products";
import { Box, Roll, Slab } from "./solids";
import styles from "./equipment.module.css";

/** El monitor que se transforma: base fija, y un panel que al final también se da la vuelta. */
export function Monitor({ children, floating }: { children: ReactNode; floating: ReactNode }) {
  return <>
    <div className={styles.part} data-s="stand" aria-hidden="true">
      <div className={styles.footPlane}><Slab className={styles.foot} slices={3}><b /></Slab></div>
      <Box className={styles.neck} />
    </div>
    <div className={`${styles.part} ${styles.type}`} data-s="panel">
      <Slab className={styles.case} slices={6}><div className={styles.bezel}><div className={styles.screen}>{children}</div></div></Slab>
      <div className={styles.floating} aria-hidden="true">{floating}</div>
    </div>
  </>;
}

/** Torre propia de esta escena: una sola caja cerrada, sin piezas adentro. Safari se equivoca al ordenar muchas caras 3D juntas. */
export function Computer() {
  return <div className={styles.part} data-s="computer" aria-hidden="true">
    <Box className={styles.cabinet} front={<i className={styles.cabinetFace}><b /><u /><u /><em /></i>} side={<i className={styles.cabinetSide}><b /><b /><em /></i>} top={<i className={styles.cabinetTop} />} />
  </div>;
}

export function Ticket() {
  return <div className={styles.ticket}>
    <h4>Mi tienda</h4>
    <p className={styles.sale}>Venta 016</p>
    <ul>
      <li><span>Playera azul</span><b>2</b></li>
      <li><span>Taza</span><b>1</b></li>
      <li><span>Gorra</span><b>1</b></li>
    </ul>
    <p className={styles.sum}><span>Artículos</span><b>4</b></p>
    <p className={styles.thanks}>¡Gracias por tu compra!</p>
    <em>Demostración</em>
  </div>;
}

export function Printer() {
  return <div className={styles.part} data-s="printer" aria-hidden="true">
    <Box className={styles.printerBody} front={<><i className={styles.printerLine} /><i className={styles.printerLed} /></>} top={<i className={styles.slot} />} />
    <div className={styles.paper}><div data-s="ticket"><Ticket /></div></div>
  </div>;
}

/** Punto de venta en pantalla. Los números siguen donde los dejó la película de portada. */
export function PosScreen({ onCharge }: { onCharge?: () => void }) {
  return <div className={styles.pos}>
    <header aria-hidden="true"><strong>Mi tienda</strong><span>Punto de venta</span><em>Demostración</em><b><Roll from="15" to="16" /> ventas</b></header>
    <div className={styles.posBody}>
      <div className={styles.catalog} aria-hidden="true">
        <h5>Inventario</h5>
        <div className={styles.products}>
          {([[Shirt, "Playeras", 40, 38], [Mug, "Tazas", 30, 29], [Cap, "Gorras", 17, 16]] as const).map(([Product, name, before, after]) =>
            <p key={name}><Product /><span>{name}</span><strong><Roll from={before} to={after} /></strong></p>)}
        </div>
        <div className={styles.last}><i /><span><Roll from="Venta 016 en curso" to="Venta 016 registrada" /></span></div>
      </div>
      <div className={styles.cart}>
        <div aria-hidden="true">
          <h5>Venta 016</h5>
          {[["Playera azul", 2], ["Taza", 1], ["Gorra", 1]].map(([name, units]) => <p key={name}><span>{name}</span><b>{units}</b></p>)}
          <p className={styles.cartTotal}><span>Artículos</span><b>4</b></p>
        </div>
        <button type="button" className={styles.charge} data-s="charge" onClick={onCharge} aria-label="Cobrar e imprimir el ticket de demostración">Cobrar</button>
      </div>
    </div>
    <div className={styles.off} data-s="off" aria-hidden="true" />
  </div>;
}
