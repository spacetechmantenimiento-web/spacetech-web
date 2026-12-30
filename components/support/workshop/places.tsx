import Image from "next/image";
import { CalendarCheck, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { Box } from "@/components/home/solutions/solids";
import { Laptop } from "./laptop";
import type { PlaceId } from "./place-data";
import { VerifiedScreen } from "./screens";
import styles from "./places.module.css";

const at = (x: number, y: number, z: number, ry = 0) => ({ transform: `translate3d(${x}em,${y}em,${z}em) rotateY(${ry}deg)` });
const Group = ({ x = 0, y = 0, z = 0, ry = 0, children }: { x?: number; y?: number; z?: number; ry?: number; children: ReactNode }) => <div className={styles.group} style={at(x, y, z, ry)}>{children}</div>;

/** Casa con maletín de herramientas en la entrada. */
function House() {
  return <>
    <Box className={styles.house} front={<><i className={styles.door} /><i className={styles.window} /></>} side={<><i className={styles.window} /><i className={styles.window} /></>} />
    <i className={styles.gable} /><i className={styles.roof} /><i className={styles.eave} />
    <Group x={6.4} z={11.6} ry={14}><Box className={styles.kit} front={<i className={styles.latch} />} /><i className={styles.handle} /></Group>
  </>;
}

/** Oficina con toldo, calendario de citas y Astro en la puerta. */
function Office() {
  return <>
    <Box className={styles.office} front={<><i className={styles.showcase} /><i className={styles.glassDoor} /></>} side={<i className={styles.sideWindow} />} />
    <i className={styles.awning} /><i className={styles.valance} />
    <Group x={-2.6} y={-16.4} z={3}><div className={styles.calendar}><CalendarCheck aria-hidden /></div></Group>
    <Group x={9.6} z={16} ry={27}><Image className={styles.astro} src="/brand/astro-frente.webp" alt="" width={763} height={1261} sizes="160px" /></Group>
  </>;
}

/** Edificio con varios puestos de trabajo. */
function Business() {
  const windows = Array.from({ length: 12 }, (_, index) => <i key={index} data-on={[1, 3, 4, 8, 11].includes(index)} />);
  return <>
    <Group x={-3}><Box className={styles.building} front={<div className={styles.windows}>{windows}</div>} side={<div className={styles.windows}>{windows.slice(0, 8)}</div>} top={<i className={styles.roofBox} />} /></Group>
    {[[-2.5, 9], [5.5, 9], [13.5, 9]].map(([x, z]) => <Group key={`${x}${z}`} x={x} z={z}>
      <Box className={styles.desk} /><Group y={-4.2}><Box className={styles.pcStand} /><div className={styles.pc}><b /></div></Group>
    </Group>)}
  </>;
}

/** Una laptop que vuelve a encender, con el símbolo de renovar completo sobre ella. */
function Renewed() {
  return <>
    <div className={styles.mini}><Laptop screen={<VerifiedScreen />} /></div>
    <Group y={-15.6} z={-6}><div className={styles.calendar}><RefreshCw aria-hidden /></div></Group>
  </>;
}

const art = { domicilio: House, oficina: Office, negocios: Business, reacondicionados: Renewed };

/** El dibujo de un lugar. Se descarga cuando la sección se acerca. */
export function PlaceArt({ id }: { id: PlaceId }) {
  const Art = art[id];
  return <div className={styles.rig}><i className={styles.shade} /><Art /></div>;
}
