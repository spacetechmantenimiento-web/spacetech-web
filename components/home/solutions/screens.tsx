import { Menu, MessageCircle } from "lucide-react";
import { Cap, Mug, Shirt } from "../film/products";
import { Slab } from "./solids";
import styles from "./screens.module.css";

const products = [[Shirt, "Playeras"], [Mug, "Tazas"], [Cap, "Gorras"]] as const;

/** Lo que queda pegado al cristal: la ventana y el espacio de cada bloque. */
export function BrowserScreen() {
  return <div className={styles.browser} data-s="browser"><div>
    <header><i /><i /><i /><span>Mi tienda</span><em>Demostración</em></header>
    <div className={styles.slots}><i /><i /><i /><i /><i /></div>
  </div></div>;
}

/** Los bloques de la página: nacen como espacio vacío en el cristal, se pintan y se despegan. */
const Cover = () => <div className={styles.coverBox}><i className={styles.cover} data-s="cover" /></div>;

export function PageBlocks() {
  return <>
    <div className={`${styles.block} ${styles.nav}`} data-s="block"><strong>Mi tienda</strong><span>Productos</span><span>Nosotros</span><b>Contacto</b><Cover /></div>
    <div className={`${styles.block} ${styles.hero}`} data-s="block">
      <div><h5>Playeras con tu idea.</h5><p>Para tu equipo, tu evento o tu marca.</p><b><MessageCircle aria-hidden />Escríbenos</b></div>
      <span className={styles.art}><Shirt /></span><Cover />
    </div>
    {products.map(([Product, name], index) => <div key={name} className={`${styles.block} ${styles.tile}`} data-s="block" data-index={index}><Product /><strong>{name}</strong><Cover /></div>)}
  </>;
}

export function PhonePage() {
  return <Slab className={styles.phone} slices={5}><div className={styles.phoneScreen}>
    <header><strong>Mi tienda</strong><Menu aria-hidden /></header>
    <div className={styles.phoneHero}><span className={styles.art}><Shirt /></span><h5>Playeras con tu idea.</h5><p>Para tu equipo, tu evento o tu marca.</p></div>
    <div className={styles.phoneTiles}>{products.slice(1).map(([Product, name]) => <p key={name}><Product />{name}</p>)}</div>
    <b className={styles.phoneCta}><MessageCircle aria-hidden />Escríbenos</b>
  </div></Slab>;
}

/** Escena 3. El plano de la pantalla: aquí cabe el negocio de quien visita. */
export function BlueprintScreen() {
  return <div className={styles.blueprint} data-s="blueprint"><strong>Tu negocio</strong><i /><i /><i /><em>Demostración</em></div>;
}

function Workshop() {
  return <div className={styles.board}>
    {[["Recibido", ["Frenos", "Afinación"]], ["En revisión", ["Suspensión"]], ["Listo", ["Batería"]]].map(([name, jobs], column) =>
      <div key={name as string}><h6>{name}</h6>{(jobs as string[]).map(job => <p key={job} data-on={column === 2}>{job}</p>)}</div>)}
  </div>;
}
function Clinic() {
  return <div className={styles.week}>
    {["Lun", "Mar", "Mié", "Jue", "Vie"].map(day => <b key={day}>{day}</b>)}
    {[[1, 1, "9:00"], [2, 2, "10:30"], [3, 1, "9:30"], [4, 3, "12:00"], [5, 2, "11:00"], [1, 3, "13:00"], [3, 3, "12:30"], [5, 1, "9:00"]].map(([column, row, hour], index) =>
      <span key={`${column}-${row}`} data-on={index % 3 === 0} style={{ gridColumn: column, gridRow: Number(row) + 1 }}>{hour}</span>)}
  </div>;
}
function Restaurant() {
  return <div className={styles.tables}>
    {[1, 2, 3, 4, 5, 6].map(table => <span key={table} data-round={table % 3 === 2} data-on={[1, 3, 5].includes(table)}>{table}</span>)}
  </div>;
}

/** Las capas: las mismas piezas, acomodadas como las usa cada negocio. */
export const layers = [
  { id: "taller", name: "Taller", detail: "Órdenes", Content: Workshop },
  { id: "consultorio", name: "Consultorio", detail: "Citas", Content: Clinic },
  { id: "restaurante", name: "Restaurante", detail: "Mesas", Content: Restaurant }
] as const;

export function BusinessLayer({ index }: { index: number }) {
  const { id, name, detail, Content } = layers[index];
  return <div className={styles.layerAt} data-s={`layer-${id}`} data-tone={index % 2 ? "claro" : "profundo"} aria-hidden="true"><Slab className={styles.layer} slices={3} name={index ? undefined : "reveal"}><div className={styles.layerFace}>
    <header><strong>{name}</strong><span>{detail}</span></header>
    <Content />
  </div></Slab></div>;
}
