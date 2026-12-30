import { BatteryCharging } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { FanArt } from "./fan";
import styles from "./laptop.module.css";

/** Atributos con la posición de una pieza; sin ellos, la coloca el CSS de quien la usa. */
export type Place = (name: string) => { style?: CSSProperties; [data: `data-${string}`]: boolean | undefined };

type SheetProps = { name: string; place?: Place; w: number; d: number; r?: number; t?: number; tone?: string; upright?: boolean; children?: ReactNode };

/** Placa con grosor. Acostada mide --w por --d; de pie, su base queda en el origen. */
export function Sheet({ name, place, w, d, r = 1, t = 3, tone, upright, children }: SheetProps) {
  return <div className={styles.part} data-w={name} {...place?.(name)}>
    <div className={`${styles.sheet} ${upright ? styles.upright : styles.flat}`} data-tone={tone ?? name} style={{ "--w": `${w}em`, "--d": `${d}em`, "--r": `${r}em` } as CSSProperties}>
      {Array.from({ length: t }, (_, index) => <i key={index} className={styles.slice} style={{ transform: `translateZ(${-(index + 1) * 0.42}em)` }} />)}
      <div className={styles.face}>{children}</div>
    </div>
    {name === "fan" && Array.from({ length: 7 }, (_, index) => <i key={index} className={styles.dust} data-dust={index} />)}
  </div>;
}

/* ---------- Dibujos: 10 unidades = 1em ---------- */
/** Teclado hundido: seis filas, con la fila de funciones más baja. */
const rowsOfKeys = [
  { y: 42, h: 17, keys: [1.5, ...Array.from({ length: 12 }, () => 1), 1] },
  { y: 64, h: 27, keys: [...Array.from({ length: 13 }, () => 1), 1.5] }, { y: 96, h: 27, keys: [1.5, ...Array.from({ length: 13 }, () => 1)] },
  { y: 128, h: 27, keys: [1.8, ...Array.from({ length: 11 }, () => 1), 1.8] }, { y: 160, h: 27, keys: [2.3, ...Array.from({ length: 10 }, () => 1), 2.3] },
  { y: 192, h: 27, keys: [1, 1, 1, 1.25, 5.3, 1.25, 1, 1, 1, 1] }
];
function Keyboard() {
  const left = 47, width = 506, gap = 5;
  return <svg viewBox="0 0 600 400" aria-hidden>
    <rect x="41" y="35" width="518" height="190" rx="10" fill="#0f1115" /><path d="M51 35.8h498" stroke="#8e95a1" strokeWidth="1.6" />
    {rowsOfKeys.map(({ y, h, keys }) => {
      const unit = (width - gap * (keys.length - 1)) / keys.reduce((sum, key) => sum + key, 0);
      let x = left;
      return keys.map((key, index) => {
        const w = key * unit, at = x;
        x += w + gap;
        return <rect key={`${y}-${index}`} x={at} y={y} width={w} height={h} rx="5" fill="#2a2e36" stroke="#3d434e" strokeWidth="1" />;
      });
    })}
    <rect x="172" y="240" width="256" height="146" rx="11" fill="#dfe2e7" stroke="#a9afba" strokeWidth="2" />
  </svg>;
}

/** Interior de la base: aluminio rebajado, con sus tornillos. */
function Tray() {
  return <svg viewBox="0 0 600 400" aria-hidden>
    <rect x="13" y="13" width="574" height="374" rx="17" fill="#b4bac5" /><rect x="17" y="19" width="566" height="366" rx="15" fill="#ccd1d9" />
    <path d="M40 214h520" stroke="#b4bac5" strokeWidth="4" />
    {[[32, 34], [568, 34], [32, 368], [568, 368], [300, 372], [300, 30]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="7" fill="#a3aab6" /><circle cx={x} cy={y} r="3" fill="#5f6672" /></g>)}
  </svg>;
}

function Board() {
  return <svg viewBox="0 0 390 190" aria-hidden>
    <g fill="none" stroke="#4d86ee" strokeWidth="2.4" opacity=".85">
      <path d="M10 28h54l18 18M10 40h46l22 22M10 150h60l20-20h30M120 96h22l12-12h20M120 108h32l14 14h30M286 60v34l14 14h70M296 60v26l12 12h62M250 170h54l16-16h60M20 170h190" />
      <path d="M150 20v18M160 20v14M170 20v18M330 128v18h40M340 128v10h30" />
    </g>
    {[[10, 28], [10, 40], [10, 150], [370, 98], [370, 108], [250, 170], [210, 170], [150, 20], [170, 20]].map(([x, y], index) => <circle key={index} cx={x} cy={y} r="4" fill="#a9c9ff" />)}
    <rect x="122" y="22" width="126" height="52" rx="4" fill="#0a2458" /><rect x="122" y="84" width="126" height="52" rx="4" fill="#0a2458" />
    <rect x="262" y="22" width="122" height="40" rx="4" fill="#0a2458" />
    <rect x="276" y="104" width="46" height="46" rx="5" fill="#071738" stroke="#4d86ee" strokeWidth="2" /><rect x="286" y="114" width="26" height="26" rx="3" fill="#1b4bb0" />
    {[0, 1, 2, 3, 4].map(index => <rect key={index} x={20 + index * 17} y="122" width="11" height="17" rx="2.5" fill="#c6d8f8" />)}
    {[0, 1, 2].map(index => <rect key={index} x={338 + index * 15} y="150" width="10" height="24" rx="5" fill="#8fb1f5" />)}
    {[0, 1, 2, 3].map(index => <rect key={index} x={130 + index * 26} y="152" width="18" height="10" rx="2" fill="#071738" />)}
    {[[10, 12], [380, 12], [10, 180], [380, 180]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="#dbe7ff" />)}
  </svg>;
}

export function RamArt() {
  return <svg viewBox="0 0 120 46" aria-hidden>
    {[0, 1, 2, 3].map(index => <g key={index}><rect x={7 + index * 28} y="7" width="22" height="21" rx="2.5" fill="#061433" /><path d={`M${11 + index * 28} 12h9`} stroke="#5d83cf" strokeWidth="1.8" /></g>)}
    {Array.from({ length: 19 }, (_, index) => <rect key={index} x={4 + index * 5.9 + (index > 11 ? 2 : 0)} y="36" width="4" height="10" fill="#f0f5ff" />)}
  </svg>;
}

export function SsdArt() {
  return <svg viewBox="0 0 120 36" aria-hidden>
    <rect x="0" y="3" width="8" height="30" fill="#f0f5ff" /><path d="M0 9h8M0 15h8M0 21h8M0 27h8" stroke="#0a2a6b" strokeWidth="1.6" />
    <rect x="13" y="6" width="20" height="24" rx="2.5" fill="#061433" />
    <rect x="38" y="5" width="70" height="26" rx="3" fill="#fff" /><text x="73" y="25" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="20" fill="#0a2a6b">SSD</text>
    <circle cx="116" cy="18" r="4" fill="#dbe7ff" />
  </svg>;
}

function Battery() {
  return <div className={styles.battery}><i /><i /><i /><span><BatteryCharging aria-hidden /></span></div>;
}

/** La laptop completa, por piezas. poses.ts dice dónde va cada una. */
export function Laptop({ screen, place }: { screen: ReactNode; place?: Place }) {
  return <>
    <Sheet place={place} name="tray" w={60} d={40} r={2.4} t={2}><Tray /></Sheet>
    <Sheet place={place} name="battery" w={50} d={13} r={1} t={3}><Battery /></Sheet>
    <Sheet place={place} name="board" w={39} d={19} r={0.8} t={2}><Board /></Sheet>
    <Sheet place={place} name="ram1" w={12} d={4.6} r={0.3} t={2} tone="ram"><RamArt /></Sheet>
    <Sheet place={place} name="ram2" w={12} d={4.6} r={0.3} t={2} tone="ram"><RamArt /></Sheet>
    <Sheet place={place} name="ssd" w={12} d={3.6} r={0.3} t={2}><SsdArt /></Sheet>
    <Sheet place={place} name="fan" w={14.5} d={16} r={3} t={3}><FanArt /></Sheet>
    <Sheet place={place} name="pipe" w={18} d={2.4} r={1.2} t={2} />
    <Sheet place={place} name="cpu" w={7} d={7} r={0.8} t={2}><i className={styles.cpu} /></Sheet>
    <Sheet place={place} name="deck" w={60} d={40} r={2.4} t={2}><Keyboard /></Sheet>
    <div className={styles.part} data-w="lid" {...place?.("lid")}>
      <i className={styles.hinge} />
      <div className={`${styles.sheet} ${styles.upright}`} data-tone="lid" style={{ "--w": "60em", "--d": "39em", "--r": "2em" } as CSSProperties}>
        {[0, 1].map(index => <i key={index} className={styles.slice} style={{ transform: `translateZ(${-(index + 1) * 0.42}em)` }} />)}
        <i className={styles.lidBack} />
        <div className={styles.face}><div className={styles.screens}>{screen}</div></div>
      </div>
    </div>
  </>;
}
