import { ArrowRight, BellRing, CheckCheck, FileText, MessageSquareText, Package } from "lucide-react";
import { Shirt } from "../film/products";
import { Slab } from "./solids";
import styles from "./flow.module.css";

const nodes = [
  { id: "pedido", name: "Pedido", icon: MessageSquareText, content: <p className={styles.bubble}>Hola, quiero 4 playeras.<small>Ana R.</small></p> },
  { id: "cotizacion", name: "Cotización", icon: FileText, content: <div className={styles.doc}><strong>COT-016</strong><span>4 playeras</span><b>Lista</b></div> },
  { id: "aviso", name: "Aviso", icon: BellRing, content: <p className={styles.bubble} data-mine>Ana, tu cotización está lista.<small>Enviado <CheckCheck aria-hidden /></small></p> },
  { id: "inventario", name: "Inventario", icon: Package, content: <div className={styles.stock}><Shirt /><strong>38<ArrowRight aria-hidden />34</strong><span>4 apartadas</span></div> }
] as const;

/** El reverso de las cuatro capas: los pasos, unidos por un cable en el escritorio. */
export function Flow() {
  return <>
    <div className={styles.cable} data-s="cable" aria-hidden="true"><svg viewBox="0 0 1040 400">
      <path d="M155 310C290 310 260 90 395 90S510 310 645 310 750 90 885 90" />
      <path data-s="lit" pathLength="1" d="M155 310C290 310 260 90 395 90S510 310 645 310 750 90 885 90" />
      <circle data-s="pulse" r="13" />
    </svg></div>
    <div className={styles.label} data-s="label" aria-hidden="true"><b>Demostración</b></div>
    {nodes.map(({ id }) => <div key={id} className={styles.padAt} data-node={id} aria-hidden="true"><span className={styles.pad} data-s={`pad-${id}`} /></div>)}
    {nodes.slice(1).map(({ id }) => <i key={id} className={styles.link} data-link={id} data-s="link" />)}
    {nodes.map(({ id, name, icon: Icon, content }) => <div key={id} className={styles.node} data-s={`node-${id}`} aria-hidden="true">
      <Slab className={styles.card} slices={3}><div className={styles.face}>
        <header><i><Icon aria-hidden /></i><strong>{name}</strong></header>
        {content}
      </div></Slab>
    </div>)}
  </>;
}
