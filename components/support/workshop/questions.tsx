import { Plus } from "lucide-react";
import { supportFaq } from "../support-data";
import styles from "./closing.module.css";

/** Nueve preguntas. `name` hace que el navegador cierre la anterior al abrir otra, sin JavaScript. */
export function Questions() {
  return <section id="preguntas" className={styles.questions} aria-labelledby="preguntas-titulo">
    <div className={styles.heading}><h2 id="preguntas-titulo">Preguntas frecuentes</h2><p>Lo que necesitas saber para dar el siguiente paso.</p></div>
    <div className={styles.list}>{supportFaq.map(({ question, answer }) => <details key={question} name="preguntas-soporte">
      <summary>{question}<Plus aria-hidden /></summary><p>{answer}</p>
    </details>)}</div>
  </section>;
}
