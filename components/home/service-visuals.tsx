import { Boxes, Database, Fan, ImageIcon, Layers3, MemoryStick, Settings2, ShoppingBag } from "lucide-react";
import styles from "./services.module.css";

function TechCareVisual() {
  return <svg viewBox="0 0 600 450" className={styles.diagram} aria-hidden="true">
    <defs>
      <linearGradient id="care-glass" x2="0" y2="1"><stop stopColor="#10374c" /><stop offset="1" stopColor="#071a29" /></linearGradient>
      <linearGradient id="care-beam"><stop stopColor="#91e6ee" stopOpacity="0" /><stop offset="1" stopColor="#91e6ee" stopOpacity=".13" /></linearGradient>
      <clipPath id="care-screen"><rect x="99" y="87" width="402" height="246" rx="8" /></clipPath>
    </defs>
    <path className={styles.deviceOutline} d="M103 72h394q18 0 18 18v255H85V90q0-18 18-18ZM85 345h430l49 39q8 9-9 12H45q-17-3-9-12Z" />
    <rect x="99" y="87" width="402" height="246" rx="8" fill="url(#care-glass)" className={styles.deviceScreen} />
    <path d="M111 362h378l19 15H92Zm152 19h74l10 10h-94Z" className={styles.keyboard} />
    <g className={styles.zone} data-zone="ram"><MemoryStick x="138" y="156" width="57" height="57" /><text x="166" y="139" textAnchor="middle">RAM</text></g>
    <g className={styles.zone} data-zone="ssd"><rect x="259" y="156" width="91" height="55" rx="6" /><path d="M273 169h25v28h-25zm37 0h25v28h-25z" /><text x="304" y="139" textAnchor="middle">SSD</text></g>
    <g className={styles.zone} data-zone="cooling"><Fan x="400" y="170" width="59" height="59" className={styles.fan} /><text x="430" y="261" textAnchor="middle">TEMP.</text></g>
    <g className={styles.zone} data-zone="system"><path d="M139 270h205v14H139zm0 25h135v14H139z" /><text x="139" y="252">SISTEMA</text></g>
    <path d="M196 184h63m91 0h48M304 211v27H242v30" className={styles.careRoutes} />
    <circle className={styles.powerNode} cx="300" cy="80" r="3" />
    <g clipPath="url(#care-screen)"><g className={styles.scanner}><rect x="43" y="87" width="55" height="246" fill="url(#care-beam)" /><path d="M99 87v246" /></g></g>
    <path d="M86 416h429" className={styles.ground} />
  </svg>;
}

function DigitalVisual() {
  return <svg viewBox="0 0 600 450" className={styles.diagram} aria-hidden="true">
    <rect x="52" y="68" width="496" height="314" rx="10" className={styles.browserFrame} />
    <path d="M52 107h496" className={styles.windowLine} />
    <g className={styles.windowDots}><circle cx="74" cy="88" r="3" /><circle cx="87" cy="88" r="3" /><circle cx="100" cy="88" r="3" /></g>
    <text x="522" y="94" textAnchor="end" className={styles.windowLabel}>DIGITAL</text>
    <g className={styles.digitalLayer} data-layer="nav"><rect x="79" y="130" width="56" height="8" rx="3" /><path d="M365 134h42m18 0h29m18 0h47" /></g>
    <g className={styles.digitalLayer} data-layer="content"><rect x="79" y="177" width="187" height="16" rx="3" /><rect x="79" y="203" width="143" height="16" rx="3" /><path d="M79 247h188M79 260h164M79 273h177" /></g>
    <g className={styles.digitalLayer} data-layer="image"><rect x="315" y="166" width="204" height="137" rx="5" /><ImageIcon x="389" y="208" width="55" height="55" strokeWidth={1} /></g>
    <g className={styles.digitalLayer} data-layer="cta"><rect x="79" y="299" width="120" height="32" rx="4" /><path d="M166 315h14m-5-5 5 5-5 5" /></g>
    <g className={styles.digitalLayer} data-layer="layout"><path d="M79 355h112m29 0h133m29 0h137" /></g>
    <path d="M52 416h496" className={styles.ground} />
  </svg>;
}

const processNodes = [
  { label: "VENTA", Icon: ShoppingBag, x: 50, y: 128, drift: "-12px, 16px", zone: "sale" },
  { label: "INVENTARIO", Icon: Boxes, x: 183, y: 230, drift: "-8px, -18px", zone: "inventory" },
  { label: "DATOS", Icon: Database, x: 316, y: 128, drift: "14px, -14px", zone: "data" },
  { label: "OPERACIÓN", Icon: Settings2, x: 449, y: 230, drift: "8px, 18px", zone: "operation" }
];

function BusinessVisual() {
  return <svg viewBox="0 0 600 450" className={styles.diagram} aria-hidden="true">
    <path d="M50 97h488M50 335h488" className={styles.ground} />
    <path d="M95 173h67v102h66m0 0h66V173h67m0 0h66v102h67" className={styles.processTrack} />
    <path d="M95 173h67v102h66m0 0h66V173h67m0 0h66v102h67" className={styles.processSignal} />
    {processNodes.map(({ label, Icon, x, y, drift, zone }, index) => <g key={label} className={styles.processNode} data-zone={zone} style={{ "--node-drift": drift, "--node-delay": `${index * .12}s` } as React.CSSProperties}>
      <rect x={x} y={y} width="90" height="90" rx="7" /><Icon x={x + 27} y={y + 25} width="36" height="36" strokeWidth={1.3} /><text x={x + 45} y={y + 119} textAnchor="middle">{label}</text>
    </g>)}
  </svg>;
}

export function ServiceVisual({ category, focus }: { category: string; focus: string }) {
  const care = category === "tech-care";
  return <figure id={`${category}-visual`} className={styles.visual} data-focus={focus}>
    <div className={styles.visualField}>
      <div className={styles.visualHeading} aria-hidden><span>{care ? "TECH CARE" : category === "digital" ? "DIGITAL" : "BUSINESS SYSTEMS"}</span><Layers3 size={17} strokeWidth={1.3} /></div>
      {care ? <TechCareVisual /> : category === "digital" ? <DigitalVisual /> : <BusinessVisual />}
    </div>
    <figcaption id={care ? "tech-care-note" : undefined}>{care ? "Cada equipo tiene una causa. La confirmamos con diagnóstico." : category === "digital" ? "Estructura, contenido y acción. Una presencia a tu altura." : "De la venta a la operación. Información conectada."}</figcaption>
  </figure>;
}
