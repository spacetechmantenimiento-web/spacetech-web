import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Box } from "@/components/home/solutions/solids";
import { Laptop, RamArt, Sheet, SsdArt, type Place } from "./laptop";
import { cameras, fanAt, laptopSpot, spots, tipAt, views, type Spot, type View } from "./bench-layout";
import { symptomPose, type Camera } from "./poses";
import { ListScreen } from "./screens";
import { Guide } from "./stage";
import { ToolHover } from "./tool-hover";
import { tools, type Tool } from "./tools";
import styles from "./bench.module.css";
import stage from "./stage.module.css";

const em = (value: number) => `${+value.toFixed(3)}em`;
const put = ({ at, turn, size = 1 }: Spot) => `translate3d(${at.map(em).join(",")}) rotateY(${turn}deg) scale3d(${size},${size},${size})`;
const vars = (wide: string, tall: string) => ({ "--wide": wide, "--tall": tall }) as CSSProperties;
const rig = ({ x, y, scale, rx, ry }: Camera) => `translate3d(${em(x)},${em(y)},0) scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg)`;

const open = { ...symptomPose(["ventilador"], true).parts };
open.fan = { ...open.fan, at: [open.fan.at[0], open.fan.at[1] + 3.4, open.fan.at[2]] };
const place: Place = name => {
  const { at, turn = [0, 0, 0], hide, lit } = open[name];
  const transform = `translate3d(${at.map(em).join(",")}) rotateX(${turn[0]}deg)`;
  return { "data-lit": lit, "data-hide": hide ?? false, style: vars(transform, transform) };
};

/* ---------- Dibujos: 10 unidades = 1em ---------- */
/** Pieza acostada en la mesa, con su sombra. */
const Flat = ({ w, h, children }: { w: number; h: number; children: ReactNode }) => <div className={styles.flat} style={{ width: em(w / 10), height: em(h / 10) }}>
  <svg viewBox={`0 0 ${w} ${h}`} className={styles.cast} aria-hidden>{children}</svg><svg viewBox={`0 0 ${w} ${h}`} aria-hidden>{children}</svg>
</div>;

const Screwdriver = () => <Flat w={300} h={62}>
  <path d="M136 25h118v12H136z" fill="#e8edf5" /><path d="M136 32h118v5H136z" fill="#8f9bb0" /><path d="M254 25l14-4 26 7v6l-26 7-14-4z" fill="#c3ccda" /><path d="M254 33l14 2h26l-26 6-14-4z" fill="#7b879d" />
  <rect x="116" y="17" width="24" height="28" rx="4" fill="#f4f7fc" /><path d="M116 34h24v7a4 4 0 0 1-4 4h-16a4 4 0 0 1-4-4z" fill="#a4afc3" />
  <path d="M24 4h72c10 0 13 8 22 10v34c-9 2-12 10-22 10H24C10 58 4 46 4 31S10 4 24 4z" fill="#ff9d2e" /><path d="M5 38c2 12 8 20 19 20h72c10 0 13-8 22-10V38z" fill="#d9760c" />
  <path d="M26 15h62M22 31h72M26 47h62" stroke="#0b1b40" strokeWidth="6" strokeLinecap="round" />
</Flat>;

const Tweezers = () => <Flat w={250} h={56}>
  <path d="M6 28c0-13 12-20 30-20 60 0 130 6 208 19-78-5-148-8-196-8-10 0-16 3-16 9s6 9 16 9c48 0 118-3 196-8C166 42 96 48 36 48 18 48 6 41 6 28z" fill="#eef2f8" />
  <path d="M32 28c0 6 6 9 16 9 48 0 118-3 196-8C166 42 96 48 36 48 18 48 6 41 6 28z" fill="#9aa6bb" />
  <path d="M84 15l44 4M84 42l44-4M92 13l44 5M92 43l44-5" stroke="#5f6d86" strokeWidth="3" />
</Flat>;

const Paste = () => <Flat w={250} h={74}>
  <rect x="4" y="12" width="12" height="50" rx="5" fill="#0d63f6" /><rect x="14" y="30" width="58" height="14" fill="#c8d5ee" /><path d="M14 38h58v6H14z" fill="#8fa3cb" />
  <rect x="62" y="4" width="13" height="66" rx="5" fill="#f4f7fc" /><rect x="70" y="14" width="128" height="46" rx="8" fill="#f8fafd" /><rect x="112" y="19" width="80" height="36" rx="5" fill="#8b95a7" /><path d="M112 40h80v10a5 5 0 0 1-5 5h-70a5 5 0 0 1-5-5z" fill="#6d788c" />
  <rect x="103" y="17" width="10" height="40" rx="3" fill="#1c2740" /><path d="M126 19v11M140 19v11M154 19v11M168 19v11M182 19v11" stroke="#fff" strokeWidth="3" />
  <path d="M198 24l16 6h22v14h-22l-16 6z" fill="#dfe6f2" /><path d="M236 32h6c5 0 6 10 0 10h-6z" fill="#8b95a7" /><circle cx="243" cy="37" r="6.5" fill="#8b95a7" />
</Flat>;

/** Tornillos vistos desde arriba, separados por tamaño. */
const screws = [[24, 30, 8], [48, 24, 8], [70, 34, 8], [32, 56, 8], [58, 60, 8], [24, 86, 8], [50, 90, 8], [74, 80, 8], [116, 28, 6], [136, 38, 6], [156, 26, 6], [174, 42, 6], [122, 90, 10], [150, 84, 10], [174, 98, 10]] as const;
const Screws = () => <svg viewBox="0 0 200 124" className={styles.fill} aria-hidden>
  <path d="M10 0H190L200 10V114L190 124H10L0 114V10z" fill="#e8edf5" />
  <rect x="8" y="8" width="84" height="108" rx="8" fill="#31405f" /><rect x="100" y="8" width="92" height="50" rx="8" fill="#31405f" /><rect x="100" y="66" width="92" height="50" rx="8" fill="#31405f" />
  {screws.map(([x, y, r]) => <g key={`${x}${y}`}><circle cx={x + 1.5} cy={y + 2} r={r} fill="#111c36" /><circle cx={x} cy={y} r={r} fill="#eef2f8" /><path d={`M${x - r * 0.55} ${y}h${r * 1.1}M${x} ${y - r * 0.55}v${r * 1.1}`} stroke="#4a5873" strokeWidth="2.6" /></g>)}
</svg>;

/**
 * Lámpara de brazo: la base va acostada en el tapete y el brazo se dibuja de pie, de frente a quien mira.
 * La pantalla lleva la lupa en la boca; la luz es cálida para que se lea como lámpara encendida.
 */
const Lamp = () => <>
  <i className={styles.lampShadow} />{[0, 1, 2].map(index => <i key={index} className={styles.lampBase} style={{ transform: `translateY(${-index * 0.6}em) rotateX(90deg)` }} />)}
  <svg viewBox="0 0 280 400" className={styles.lamp} aria-hidden>
    <defs>
      <linearGradient id="taller-luz" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff3c9" stopOpacity=".5" /><stop offset="1" stopColor="#fff0bd" stopOpacity="0" /></linearGradient>
      <linearGradient id="taller-pantalla" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#fff" /><stop offset=".55" stopColor="#e6ecf6" /><stop offset="1" stopColor="#9aa9c6" /></linearGradient>
      <radialGradient id="taller-lupa" cx=".4" cy=".35"><stop stopColor="#fffdf2" /><stop offset=".6" stopColor="#ffe79a" /><stop offset="1" stopColor="#f6c65b" /></radialGradient>
    </defs>
    <path d="M45 384L24 222M57 382L36 220" stroke="#f4f7fc" strokeWidth="6.5" strokeLinecap="round" /><path d="M59 384L39 222" stroke="#8f9cb4" strokeWidth="2.5" />
    <path d="M27 214L112 74M38 220L122 82" stroke="#f4f7fc" strokeWidth="6.5" strokeLinecap="round" /><path d="M41 221L125 84" stroke="#8f9cb4" strokeWidth="2.5" />
    <path d="M50 184l20-33" stroke="#0d63f6" strokeWidth="7" strokeDasharray="3.4 2.6" /><path d="M118 77l36 20" stroke="#dfe6f2" strokeWidth="10" strokeLinecap="round" />
    <rect x="38" y="370" width="26" height="22" rx="6" fill="#0d63f6" /><circle cx="31" cy="218" r="14" fill="#0d63f6" /><circle cx="31" cy="218" r="5.5" fill="#fff" /><circle cx="118" cy="77" r="13" fill="#0d63f6" /><circle cx="118" cy="77" r="5" fill="#fff" />
    <g transform="translate(182 178) rotate(-13)">
      <path d="M-56 4L-92 168H92L56 4z" fill="url(#taller-luz)" />
      <rect x="-15" y="-90" width="30" height="20" rx="7" fill="#0d63f6" />
      <path d="M-62 0C-60-40-38-66-18-74H18C38-66 60-40 62 0z" fill="url(#taller-pantalla)" /><path d="M-40-24C-34-44-24-56-14-62" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" />
      <ellipse rx="62" ry="24" fill="#f8fafd" /><ellipse rx="62" ry="24" fill="none" stroke="#8f9cb4" strokeWidth="2" /><ellipse cy="1" rx="50" ry="17.5" fill="url(#taller-lupa)" /><path d="M-32-4C-22-11-8-12 4-12" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
    </g>
  </svg>
</>;

const art: Record<Tool, ReactNode> = {
  destornillador: <Screwdriver />, pinzas: <Tweezers />, pasta: <Paste />, lampara: <Lamp />,
  tornillos: <Box className={styles.tray} top={<Screws />} />,
  ram: <Sheet name="mesa-ram" w={17} d={6.5} r={0.3} t={2} tone="ram"><RamArt /></Sheet>,
  ssd: <Sheet name="mesa-ssd" w={17} d={5.1} r={0.3} t={2} tone="ssd"><SsdArt /></Sheet>
};

const byView = (value: (view: View) => string) => vars(value("wide"), value("tall"));

/**
 * El taller de Astro. La mesa llega armada en el HTML; al cargar, y una sola vez, el haz recorre la laptop,
 * se marca cada revisión y el ventilador queda señalado (todo con CSS).
 */
export function Bench() {
  return <ToolHover className={`${stage.object} ${styles.object}`}>
    <Image className={styles.astro} src="/brand/astro-tecnico.webp" alt="" width={946} height={1385} sizes="(min-width: 1100px) 360px, 45vw" priority />
    <div className={styles.rig} style={byView(view => rig(cameras[view]))}>
      <i className={styles.table} /><i className={styles.apron} /><i className={styles.mat} />
      <div className={styles.item} style={byView(view => put(laptopSpot[view]))} aria-hidden="true">
        <i className={styles.under} />
        <Laptop place={place} screen={<ListScreen name="diagnostico" title="Diagnóstico en curso" rows={[{ text: "Temperatura", note: "Por revisar", look: true }, { text: "Memoria" }, { text: "Disco" }, { text: "Batería" }]} />} />
      </div>
      {tools.map(({ id, name, use }) => <div key={id} className={styles.item} data-tool={id} style={byView(view => put(spots[id][view]))}>
        <div className={styles.lift} aria-hidden="true">{art[id]}</div>
        <button type="button" className={styles.hit} aria-label={`${name}: ${use}`} style={{ width: em(spots[id].size[0]), height: em(spots[id].size[1]) }} />
      </div>)}
    </div>
    {/* El haz va en su propia escena 3D: si comparte la de la mesa, cruza las piezas y Safari tapa algunas al pasar. */}
    <div className={styles.rig} style={byView(view => rig(cameras[view]))} aria-hidden="true"><div className={styles.item} style={byView(view => put(laptopSpot[view]))}><i className={styles.scan} /></div></div>
    <div aria-hidden="true">
      {views.map(view => <Guide key={view} wide={view === "wide"} camera={cameras[view]} tag={{ text: "Revisar ventilador", on: fanAt(view), to: view === "wide" ? [-9.5, 9.4] : [0.1, 8] }} />)}
      {tools.map(({ id, name, use }) => <p key={id} className={styles.tip} data-tip={id} style={byView(view => { const { x, y } = tipAt(id, view); return `translate(${em(x)},${em(y)})`; })}><span><strong>{name}</strong>{use}</span></p>)}
    </div>
  </ToolHover>;
}
