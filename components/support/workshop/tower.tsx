import type { CSSProperties, ReactNode } from "react";
import { Box } from "@/components/home/solutions/solids";
import { Blades } from "./fan";
import type { PcPart } from "./pc-parts";
import { homes } from "./tower-homes";
import styles from "./tower.module.css";

const move = (x: number, y: number, z: number) => ({ transform: `translate3d(${x}em,${y}em,${z}em)` });
function Piece({ id, lit, at, children }: { id: PcPart; lit?: readonly PcPart[]; at: readonly [number, number, number]; children: ReactNode }) {
  return <div className={styles.part} data-pc={id} data-lit={lit?.includes(id)} style={move(...at)}>{children}</div>;
}
/** Las aspas van en su propia capa: así giran sin volver a dibujar el ventilador. */
const CaseFan = ({ size = 100, count = 9 }: { size?: number; count?: number }) => <i className={styles.fan}><svg viewBox="0 0 120 120" aria-hidden>
  <rect x="3" y="3" width="114" height="114" rx="14" fill="#0b1b40" stroke="#4a6db5" strokeWidth="3" /><circle cx="60" cy="60" r="52" fill="#050d22" />
  <circle className={styles.ring} cx="60" cy="60" r="51" fill="none" strokeWidth="6" />
  {[[14, 14], [106, 14], [14, 106], [106, 106]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill="#a9bfe8" />)}
</svg><svg viewBox="0 0 120 120" className={styles.blades} aria-hidden><g transform="translate(10 10)"><Blades count={count} size={size} /></g></svg></i>;

const LiteFan = ({ count = 9 }: { count?: number }) => <i className={`${styles.fan} ${styles.liteFan}`} style={{ "--blade": `${360 / count}deg` } as CSSProperties} />;

function Motherboard() {
  return <svg viewBox="0 0 270 310" aria-hidden>
    <rect width="270" height="310" rx="8" fill="#0f3c98" /><rect x="2" y="2" width="266" height="306" rx="7" fill="none" stroke="#5b8ff0" strokeWidth="3" />
    <path d="M60 170v40h70M70 170v28h80M190 150v60h40M20 240h110l20 20h100M20 252h104l20 20h106M150 30h30M40 160v60" fill="none" stroke="#4d86ee" strokeWidth="3" />
    <rect x="6" y="10" width="34" height="112" rx="5" fill="#dfe8f7" /><path d="M12 24h22M12 38h22M12 52h22M12 66h22M12 80h22M12 94h22" stroke="#8397c1" strokeWidth="5" />
    <rect x="70" y="8" width="100" height="24" rx="4" fill="#dfe8f7" /><path d="M80 14v12M92 14v12M104 14v12M116 14v12M128 14v12M140 14v12M152 14v12" stroke="#8397c1" strokeWidth="4" />
    <rect x="74" y="52" width="92" height="92" rx="6" fill="#dfe8f7" stroke="#8397c1" strokeWidth="3" />
    {[0, 1, 2, 3].map(index => <rect key={index} x={196 + index * 15} y="34" width="9" height="134" rx="3" fill="#071738" />)}
    <rect x="30" y="196" width="150" height="12" rx="3" fill="#071738" /><rect x="30" y="276" width="190" height="14" rx="3" fill="#dfe8f7" />
    <rect x="196" y="206" width="56" height="56" rx="6" fill="#dfe8f7" /><path d="M206 218h36M206 230h36M206 242h36" stroke="#8397c1" strokeWidth="4" />
  </svg>;
}

/** Torre de escritorio con costado de cristal. `purpose` solo cambia la luz; `lit` destaca piezas; `lite` la dibuja con menos piezas, para cuando se ve pequeña. */
export function Tower({ purpose = "trabajo", lit, lite }: { purpose?: string; lit?: readonly PcPart[]; lite?: boolean }) {
  const Fan = lite ? LiteFan : CaseFan;
  return <div className={styles.tower} data-purpose={purpose}>
    <div className={styles.part} data-pc="case">
      <i className={`${styles.plane} ${styles.back}`}><b /><b /><b /></i>
      <i className={`${styles.plane} ${styles.rear}`}>{!lite && <CaseFan />}</i>
      <i className={`${styles.plane} ${styles.floor}`} />
    </div>
    <Piece lit={lit} id="board" at={homes.board}><i className={styles.mother}><Motherboard /></i></Piece>
    {!lite && <Piece lit={lit} id="cpu" at={homes.cpu}><i className={styles.chip} /></Piece>}
    <Piece lit={lit} id="ram" at={homes.ram}>{(lite ? [0, 2] : [0, 1, 2, 3]).map(index => <div key={index} className={styles.part} style={move(index * 1.5 - 2.25, 0, 0)}><Box className={styles.stick} /></div>)}</Piece>
    <Piece lit={lit} id="cooler" at={homes.cooler}>
      <Box className={styles.heatsink} front={<i className={styles.fins} />} side={<i className={styles.finSide} />} top={<i className={styles.finTop} />} />
      {!lite && <div className={styles.part} style={move(5.9, 0.6, 0)}><Box className={styles.coolerFan} side={<CaseFan />} /></div>}
    </Piece>
    <Piece lit={lit} id="psu" at={homes.psu}><Box className={styles.psu} front={<><i className={styles.psuGrid} /><strong>Fuente</strong></>} top={<i className={styles.psuTop} />} /></Piece>
    <Piece lit={lit} id="storage" at={homes.storage}><Box className={styles.drive} front={<><strong>SSD</strong><i /></>} /></Piece>
    <Piece lit={lit} id="gpu" at={homes.gpu}><Box className={styles.gpu} front={<><Fan count={11} /><Fan count={11} /><em /></>} top={<i className={styles.gpuTop} />} /></Piece>
    <div className={styles.part} data-pc="shell">
      <i className={`${styles.plane} ${styles.right}`}><Fan /><Fan /><Fan /></i>
      <i className={`${styles.plane} ${styles.top}`}><b /><u /></i>
      <i className={`${styles.plane} ${styles.frame}`} />
    </div>
    <Piece lit={lit} id="glass" at={homes.glass}><i className={styles.glass}><u /><u /><u /><u /></i></Piece>
  </div>;
}

/** Marco común: cámara y tamaño. */
export function TowerStage({ children, className = "", camera }: { children: ReactNode; className?: string; camera?: CSSProperties }) {
  return <div className={`${styles.object} ${className}`} aria-hidden="true"><div className={styles.rig} style={camera}><i className={styles.glow} />{children}</div></div>;
}
