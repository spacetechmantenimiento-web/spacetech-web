import { Check, FileText, MessageSquareText, Package, Users } from "lucide-react";
import type { PieceId } from "./choreography";
import { Cap, Mug, Shirt } from "./products";
import styles from "./modules.module.css";

const heads = {
  pedidos: { name: "Pedidos", icon: MessageSquareText, stat: "2 por entregar" },
  inventario: { name: "Inventario", icon: Package, stat: "Al día" },
  clientes: { name: "Clientes", icon: Users, stat: "3 activos" },
  cotizaciones: { name: "Cotizaciones", icon: FileText, stat: "1 aprobada" }
} as const;

/** Un número que rueda al registrarse la venta. */
function Roll({ from, to }: { from: number; to: number }) {
  return <span className={styles.roll}><span data-part="roll"><b>{from}</b><b>{to}</b></span></span>;
}

function Content({ id }: { id: PieceId }) {
  if (id === "pedidos") return <div className={styles.rows}>
    <p><Shirt /><span>12 playeras<small>Ana R.</small></span><b data-on>Listo</b></p>
    <p><Mug /><span>6 tazas<small>Luis M.</small></span><b>Nuevo</b></p>
  </div>;
  if (id === "inventario") return <div className={styles.stock}>
    <p><Shirt /><strong><Roll from={42} to={40} /></strong>Playeras</p>
    <p><Mug /><strong><Roll from={31} to={30} /></strong>Tazas</p>
    <p><Cap /><strong><Roll from={18} to={17} /></strong>Gorras</p>
  </div>;
  if (id === "clientes") return <div className={styles.people}>
    <p><i>A</i>Ana R.<small>3 pedidos</small></p><p><i>L</i>Luis M.<small>2 pedidos</small></p><p><i>C</i>Carla T.<small>1 pedido</small></p>
  </div>;
  return <div className={styles.rows}>
    <p><em>COT-014</em><span>Ana R.</span><b data-on><Check aria-hidden /> Aprobada</b></p>
    <p><em>COT-015</em><span>Luis M.</span><b>Enviada</b></p>
  </div>;
}

/** Una cara del módulo. `plan` es la misma cara dibujada como plano, encima de la terminada. */
export function ModuleFace({ id, plan = false }: { id: PieceId; plan?: boolean }) {
  const { name, icon: Icon, stat } = heads[id];
  return (
    <div className={styles.face} data-plan={plan}>
      <header><span><Icon aria-hidden /></span><h4>{name}</h4><small>{stat}</small></header>
      <Content id={id} />
    </div>
  );
}

export function TopBar() {
  return <div className={styles.top}><strong>Mi tienda</strong><span>Resumen de hoy</span><em>Demostración</em><i><Roll from={14} to={15} /> ventas</i></div>;
}
