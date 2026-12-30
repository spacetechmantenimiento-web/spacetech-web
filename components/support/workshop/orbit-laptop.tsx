import { Laptop } from "./laptop";
import { OffScreen, VerifiedScreen } from "./screens";
import styles from "./closing.module.css";

/** La laptop aprobada, armada y abierta. Llega apagada y enciende al detenerse. */
export function OrbitLaptop() {
  return <div className={styles.view}><div className={styles.laptop}><Laptop screen={<><OffScreen /><div className={styles.on}><VerifiedScreen /></div></>} /></div></div>;
}
