import Image from "next/image";
import localFont from "next/font/local";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { pieceIds, type PieceId } from "./choreography";
import { ModuleFace, TopBar } from "./modules";
import { Chat, Notebook, Quote, Sheet } from "./pieces";
import { Cap, Mug, Shirt } from "./products";
import styles from "./film.module.css";

const hand = localFont({ src: "../../../node_modules/@fontsource/caveat/files/caveat-latin-600-normal.woff2", variable: "--font-hand", display: "swap", preload: false });

export const filmSteps = [
  { name: "Entendemos", text: "Hoy tu negocio vive en libretas, chats y hojas sueltas." },
  { name: "Diseñamos", text: "Le damos orden antes de escribir código." },
  { name: "Construimos", text: "Un sistema hecho a la medida de cómo trabajas." },
  { name: "Publicamos", text: "En tu computadora y en tu celular." }
] as const;

const fronts: Record<PieceId, { Piece: () => ReactNode; from: string; to: string }> = {
  pedidos: { Piece: Chat, from: "Chat", to: "Pedidos" },
  inventario: { Piece: Sheet, from: "Hoja de cálculo", to: "Inventario" },
  clientes: { Piece: Notebook, from: "Libreta", to: "Clientes" },
  cotizaciones: { Piece: Quote, from: "Hoja suelta", to: "Cotizaciones" }
};

const order = (index: number) => ({ "--n": index }) as CSSProperties;

function Plate({ name, className = "", children }: { name: "screen" | "flow" | "data"; className?: string; children: ReactNode }) {
  return <div className={`${styles.layer} ${styles[name]} ${className}`} data-film={name}>
    {[1, 2, 3, 4].map(index => <span key={index} className={styles.edge} data-part="edge" />)}
    <div className={styles.plateFace}>{children}</div>
  </div>;
}

/** El objeto completo de la película. Se coloca con applyFilm(); aquí solo se describe. */
export function Film() {
  return (
    <div className={`${styles.object} ${hand.variable}`} data-film="object" aria-hidden="true">
      <div className={styles.world} data-film="world">
        <span className={styles.floor} />
        <div className={styles.rig} data-film="rig">
          <div className={styles.lid} data-film="lid" />
          <div className={styles.deck} data-film="deck"><i /></div>
          <div className={styles.plate} data-film="plate">
            <Plate name="data"><b /></Plate>
            <div className={styles.cylinders} data-film="cylinders">
              {["Clientes", "Productos", "Ventas"].map(name => <div key={name} className={styles.cylinder}>
                {[0, 1, 2, 3, 4, 5].map(index => <i key={index} data-part="ring" data-ring={index % 2 === 1} />)}<b>{name}</b>
              </div>)}
            </div>
            <Plate name="flow">
              <div className={styles.buildBody} data-film="buildBody"><div className={styles.steps4} data-part="open">{["Pedido", "Cotización", "Cobro", "Entrega"].map((name, index) => <span key={name}>{index > 0 && <ArrowRight aria-hidden />}<b>{name}</b></span>)}</div></div>
            </Plate>
            <Plate name="screen">
              <TopBar />
              <div className={styles.wipe} data-film="blueprint" data-part="wipe"><div className={styles.blueprint}><div className={styles.planBody} data-film="planBody">
                <svg className={styles.draft} viewBox="0 0 880 550">
                  <path pathLength="1" d="M60 22H820M60 11v22M820 11v22" /><path pathLength="1" d="M28 40v470M17 40h22M17 510h22" />
                  <rect x="60" y="40" width="760" height="58" rx="12" />
                  {[[75, 121], [448, 121], [75, 315], [448, 315]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="357" height="180" rx="16" />)}
                </svg>
                {[-1, 0, 1].map(index => <i key={index} style={order(index)} />)}
                <div className={styles.planBody} data-film="planLabel"><em>Demostración</em></div>
              </div></div></div>
            </Plate>
          </div>
          {pieceIds.map(id => {
            const { Piece } = fronts[id];
            return <div key={id} className={styles.piece} data-film-piece={id}>
              <div className={styles.front} data-part="front"><Piece /></div>
              <div className={styles.back}>
                {[1, 2, 3].map(index => <span key={index} className={styles.moduleEdge} data-part="edge" />)}
                <div className={styles.moduleFace} data-part="face"><ModuleFace id={id} /><div className={styles.wipe} data-part="wipe"><div><ModuleFace id={id} plan /></div></div></div>
              </div>
            </div>;
          })}
        </div>

        {pieceIds.map(id => <p key={id} className={styles.callout} data-for={id} data-film="callout"><span>{fronts[id].from}</span><ArrowRight aria-hidden /><strong>{fronts[id].to}</strong></p>)}
        {[["pantalla", "Pantalla", "Lo que ves y tocas"], ["procesos", "Procesos", "Los pasos de tu negocio"], ["datos", "Datos", "Tu información, en orden"]].map(([id, name, text]) =>
          <p key={id} className={styles.layerName} data-for={id} data-film="name"><strong>{name}</strong><span>{text}</span></p>)}

        <div className={styles.host} data-film="host"><Image src="/brand/astro-frente.webp" alt="" width={763} height={1261} sizes="360px" /></div>
        <div className={styles.phone} data-film="phone">
          <div className={styles.phoneTop}><strong>Nueva venta</strong><small>Ana R.</small></div>
          {([[Shirt, "Playeras", 2], [Mug, "Tazas", 1], [Cap, "Gorras", 1]] as const).map(([Product, name, units]) =>
            <div key={name} className={styles.item}><Product /><span>{name}</span><em><Minus aria-hidden /><b>{units}</b><Plus aria-hidden /></em></div>)}
          <div className={styles.phoneTotal}><span>Artículos</span><strong>4</strong></div>
          <div className={styles.pay}>Cobrar</div>
        </div>
        <div className={styles.toast} data-film="toast"><i><Check aria-hidden /></i><p><strong>Venta registrada</strong><span>Inventario actualizado</span></p></div>
      </div>
    </div>
  );
}

export function Captions() {
  return <div className={styles.captions} data-launch-captions>
    {filmSteps.map(({ name, text }) => <div key={name} className={styles.caption} data-launch-caption><h2>{name}</h2><p>{text}</p></div>)}
  </div>;
}

export function Steps({ current }: { current?: number }) {
  return <ol className={styles.steps} aria-hidden="true">
    {filmSteps.map(({ name }, index) => <li key={name} data-launch-step data-current={index === current}>{name}</li>)}
  </ol>;
}

/** Posiciones fijas para que el servidor y el navegador dibujen las mismas estrellas. */
const stars = (count: number, seed: number, size: number) => Array.from({ length: count }, (_, index) => {
  const random = (salt: number) => {
    const value = Math.imul((index + 1) * 7919 + salt * 104729 + seed * 1000, 2654435761) >>> 0;
    return ((value ^ (value >>> 15)) % 10007) / 10007;
  };
  return `${(random(1) * 104).toFixed(1)}vw ${(random(2) * 100).toFixed(1)}vh 0 ${(random(3) * size).toFixed(1)}px rgba(255,255,255,${(0.25 + random(4) * 0.5).toFixed(2)})`;
}).join(",");

/** Afuera: dos planos de estrellas y la curva del planeta. */
export function Space() {
  return <div className={styles.space} data-launch-space aria-hidden="true">
    <i className={styles.starsFar} style={{ boxShadow: stars(64, 1, 0.4) }} /><i className={styles.starsNear} style={{ boxShadow: stars(24, 2, 0.9) }} />
    <Image className={styles.planet} src="/brand/planeta.webp" alt="" width={2400} height={820} unoptimized priority />
  </div>;
}

export { styles as filmStyles };
