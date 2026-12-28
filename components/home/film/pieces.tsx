import { CheckCheck, FileSpreadsheet, Mic, Paperclip, Plus } from "lucide-react";
import styles from "./pieces.module.css";

/** Lo que hoy usa el negocio. Medidas en em para que cada pieza escale completa. */
export function Notebook() {
  return (
    <div className={styles.notebook}>
      <div className={styles.page}>
        <h4>Clientes</h4>
        <p>Ana R. debe 2 playeras</p>
        <p><s>Luis M. tel. 55…</s></p>
        <p>Luis M. cambió de tel.</p>
        <p>Carla apartó 1 gorra</p>
        <p>¿Señora del café?</p>
      </div>
      <div className={styles.page}>
        <h4>Pendientes</h4>
        <p className={styles.done}>Contar tazas</p>
        <p className={styles.todo}>Pasar pedidos a Excel</p>
        <p className={styles.todo}>Avisarle a Ana</p>
        <p className={styles.todo}>Buscar cotización</p>
        <svg className={styles.circle} viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M18 34C10 10 70 4 120 6s76 14 70 30-60 20-108 18S14 46 26 22" /></svg>
      </div>
      <span className={styles.spiral}>{Array.from({ length: 11 }, (_, index) => <i key={index} />)}</span>
      <span className={styles.ribbon} />
      <svg className={styles.pen} viewBox="0 0 240 26"><path fill="#0a2a6b" d="M34 3h170a10 10 0 0 1 0 20H34z" /><path fill="#0d63f6" d="M150 3h12v20h-12z" /><path fill="#dbe5f7" d="M34 3 8 11v4l26 8z" /><path fill="#0a2a6b" d="m8 11-7 2 7 2z" /><path stroke="#5c8df0" strokeWidth="2" strokeLinecap="round" d="M44 8h98M170 8h30" /></svg>
    </div>
  );
}

const cells = [
  ["Producto", "Hay", "Apartado", "¿Quién?"],
  ["Playeras", "42", "12", "Ana"],
  ["Tazas", "31", "#¡REF!", "Luis"],
  ["Gorras", "18", "¿5?", ""],
  ["", "", "", ""]
];

export function Sheet() {
  return (
    <div className={styles.sheet}>
      <div className={styles.sheetTop}><FileSpreadsheet aria-hidden /><strong>Inventario_final_v3</strong><em>Demostración</em></div>
      <div className={styles.formula}><em>fx</em>=CONTAR(Hoja1!B2:B40)</div>
      <div className={styles.grid}>
        {["", "A", "B", "C", "D"].map((letter, index) => <b key={index}>{letter}</b>)}
        {cells.flatMap((row, r) => [<b key={`n${r}`}>{r + 1}</b>, ...row.map((cell, c) => (
          <span key={`${r}-${c}`} data-head={r === 0} data-error={cell.startsWith("#")} data-active={cell === "¿5?"}>{cell}</span>
        ))])}
      </div>
      <div className={styles.tabs}><span>Hoja1</span><span>Hoja1 (2)</span><span data-on>BUENA</span><Plus aria-hidden /></div>
    </div>
  );
}

export function Chat() {
  return (
    <div className={styles.chat}>
      <div className={styles.chatTop}><span>A</span><div><strong>Ana R.</strong><small>en línea</small></div><b>9</b></div>
      <div className={styles.messages}>
        <p>Hola, ¿tienes playeras azules?<small>10:02</small></p>
        <p data-mine>Sí, ¿cuántas?<small>10:40 <CheckCheck aria-hidden /></small></p>
        <p>12 para el viernes<small>10:41</small></p>
        <p>¿Me confirmas?<small>13:15</small></p>
      </div>
      <div className={styles.write}><Paperclip aria-hidden /><span>Mensaje</span><Mic aria-hidden /></div>
    </div>
  );
}

export function Quote() {
  return (
    <div className={styles.quote}>
      <div className={styles.quotePaper}>
        <h4>Cotización</h4>
        <p>para: Luis M.</p>
        <ul><li><span>12</span> playeras</li><li><span>6</span> tazas</li><li><s><span>3</span> gorras</s></li><li><span>5</span> gorras</li></ul>
        <p className={styles.total}>Total: <u>por confirmar</u></p>
        <svg className={styles.scribble} viewBox="0 0 200 40"><path d="M6 28C40 8 60 34 88 18s52-14 70 2 24 10 34-6" /></svg>
      </div>
      <span className={styles.tape} />
    </div>
  );
}
