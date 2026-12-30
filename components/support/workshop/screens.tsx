import { Check, Search } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./screens.module.css";

/** Lo que muestra la laptop. Cada pantalla llena el cristal; la película las encima y cambia su opacidad. */
function Screen({ name, children }: { name: string; children?: ReactNode }) {
  return <div className={styles.screen} data-screen={name}>{children}</div>;
}
export const OffScreen = () => <Screen name="apagada" />;

/** Un ícono y pocas palabras. Queda arriba: abajo pasan las piezas que se levantan. */
export const MessageScreen = ({ icon, children }: { icon?: ReactNode; children: ReactNode }) => <Screen name="mensaje">{icon && <span className={styles.badge}>{icon}</span>}<strong>{children}</strong></Screen>;

export const VerifiedScreen = () => <Screen name="verificado"><span className={styles.badge}><Check aria-hidden /></span><strong>Verificado</strong><small>Demostración</small></Screen>;

/** La propuesta aparece en la propia pantalla, sin precios. */
export const ProposalScreen = () => <Screen name="propuesta"><div className={styles.sheet}>
  <p><strong>Tu propuesta</strong><span>Demostración</span></p>
  <ul>{["Limpiar el ventilador", "Ampliar la RAM", "Cambiar a SSD"].map(item => <li key={item}><Check aria-hidden />{item}</li>)}</ul>
  <b data-screen-button>Autorizar</b>
</div></Screen>;

/** Lista de revisión. `look` marca el punto que necesita atención. */
export function ListScreen({ title, rows, name = "lista" }: { title: string; name?: string; rows: { text: string; note?: string; look?: boolean }[] }) {
  return <Screen name={name}><div className={styles.sheet}>
    <p><strong>{title}</strong><span>Demostración</span></p>
    <ul>{rows.map(({ text, note, look }) => <li key={text} data-look={look}>{look ? <Search aria-hidden /> : <Check aria-hidden />}{text}{note && <em>{note}</em>}</li>)}</ul>
  </div></Screen>;
}
