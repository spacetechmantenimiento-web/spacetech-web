"use client";

import { ArrowUpRight, Copy, Map, X } from "lucide-react";
import { useEffect, useState } from "react";
import { mapsEmbedUrl, mapsUrl } from "@/components/home/site-data";
import shared from "./shared.module.css";
import styles from "./visit.module.css";

const ADDRESS = "Eje 1 Nte. 135, Moctezuma 2da Secc, Venustiano Carranza, 15530, CDMX";
const MAP_WAIT_MS = 12000;

/** Copia con el método del navegador y, si no lo permite, con el anterior. */
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = Object.assign(document.createElement("textarea"), { value: text, readOnly: true });
    field.style.cssText = "position:fixed;left:0;top:0;opacity:0";
    document.body.append(field);
    field.select();
    let done = false;
    try { done = document.execCommand("copy"); } catch { /* Se avisa abajo. */ }
    field.remove();
    return done;
  }
}

export function CopyAddress() {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 6000);
    return () => clearTimeout(timer);
  }, [status]);
  const onCopy = async () => {
    setStatus("");
    if (await copy(ADDRESS)) return setStatus("Dirección copiada");
    // Queda seleccionada en la tarjeta para copiarla a mano.
    const address = document.querySelector("#contacto [data-address]");
    if (address) window.getSelection()?.selectAllChildren(address);
    setStatus("No se pudo copiar. La dirección quedó seleccionada en la tarjeta.");
  };
  return <>
    <button type="button" className={shared.button} data-kind="linea" onClick={onCopy}><Copy aria-hidden />Copiar dirección</button>
    <p className={styles.status} role="status">{status}</p>
  </>;
}

/** El mapa real solo se pide al tocar el botón. */
export function OfficeMap() {
  const [state, setState] = useState<"closed" | "loading" | "ready" | "failed">("closed");
  useEffect(() => {
    if (state !== "loading") return;
    if (!navigator.onLine) return setState("failed");
    const timer = setTimeout(() => setState("failed"), MAP_WAIT_MS);
    return () => clearTimeout(timer);
  }, [state]);
  const open = state !== "closed";
  return <>
    <button type="button" className={styles.mapButton} aria-expanded={open} aria-controls="mapa-oficina" onClick={() => setState(open ? "closed" : "loading")}>{open ? <X aria-hidden /> : <Map aria-hidden />}{open ? "Cerrar mapa" : "Ver mapa"}</button>
    <div id="mapa-oficina" className={styles.map} data-state={state} hidden={!open}>
      {(state === "loading" || state === "ready") && <iframe title="Mapa de la oficina de SpaceTech en Venustiano Carranza, CDMX" src={mapsEmbedUrl} referrerPolicy="no-referrer-when-downgrade" allowFullScreen onLoad={() => setState("ready")} />}
      {open && state !== "ready" && <p role="status">{state === "failed" ? "El mapa no cargó." : "Cargando el mapa…"}</p>}
      <a href={mapsUrl} target="_blank" rel="noreferrer">Abrir en Google Maps<ArrowUpRight aria-hidden /></a>
    </div>
  </>;
}
