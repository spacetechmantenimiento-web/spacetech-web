"use client";

import Image from "next/image";
import { CalendarCheck } from "lucide-react";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { Box } from "@/components/home/solutions/solids";
import { dashes, officeCameras, routes, sampleVisit, views, type View } from "./choreography";
import { useShortScene } from "./use-short-scene";
import styles from "./visit.module.css";

const em = (value: number) => `${value.toFixed(2)}em`;
const both = (make: (view: View) => string) => Object.fromEntries(views.map(view => [`--${view}`, make(view)])) as CSSProperties;
const at = ({ x, y }: { x: number; y: number }) => `translate(${em(x)},${em(y)})`;
/** Marco del dibujo de cada ruta y sus trazos: rayas azules sobre una cinta blanca. */
const strokes: Record<View, { box: readonly [number, number, number, number]; width: number; dash: number; gap: number }> = { wide: { box: [-36, 14, 50, 32], width: 4.4, dash: 3, gap: 3.2 }, tall: { box: [-29, 14, 42, 46], width: 6, dash: 3, gap: 3.4 } };
const At = ({ x = 0, y = 0, z = 0, ry = 0, children }: { x?: number; y?: number; z?: number; ry?: number; children: ReactNode }) => <div className={styles.group} style={{ transform: `translate3d(${x}em,${y}em,${z}em) rotateY(${ry}deg)` }}>{children}</div>;

/** Una oficina vista por dentro, sin fachada: es una ilustración, no un retrato del lugar. */
export function OfficeArt() {
  const scene = useRef<HTMLDivElement>(null);
  useShortScene(scene, (progress, view, write, section) => {
    const { route, astro, pin, card } = sampleVisit(progress, view);
    const one = (name: string) => section.querySelector<HTMLElement>(`[data-${name}]`);
    const { dash, gap } = strokes[view];
    const [ribbon, line] = ["ribbon", "line"].map(name => section.querySelector<SVGPathElement>(`[data-${name}="${view}"]`));
    write(ribbon, "stroke-dashoffset", 1 - route);
    write(ribbon, "visibility", route > 0 ? "visible" : "hidden");
    write(line, "visibility", route > 0 ? "visible" : "hidden");
    write(line, "stroke-dasharray", dashes(route * routes[view].length, dash, gap));
    write(one("walker"), "transform", `${at(astro)} translateY(${em(-astro.hop)}) rotate(${astro.lean.toFixed(2)}deg)`);
    write(one("pin"), "transform", `${at(pin)} translateY(${em(pin.drop)})`);
    write(one("pin"), "opacity", pin.show);
    write(one("card"), "opacity", card);
    write(one("card"), "transform", `translateY(${((1 - card) * 1.6).toFixed(3)}rem)`);
  });
  return <div ref={scene} className={styles.scenery}><div className={styles.object}>
    <div className={styles.rig} style={both(view => { const { scale, rx, ry } = officeCameras[view]; return `scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg)`; })}>
      <svg className={styles.floor} viewBox="-70 -40 140 120">
        <defs><radialGradient id="oficina-sombra"><stop offset=".55" stopColor="#0a2a6b" stopOpacity=".26" /><stop offset="1" stopColor="#0a2a6b" stopOpacity="0" /></radialGradient></defs><ellipse cx="0" cy="2" rx="36" ry="30" fill="url(#oficina-sombra)" />
      </svg>
      {views.map(view => { const { box: [x, y, w, h], width, dash, gap } = strokes[view], { d } = routes[view]; return <svg key={view} className={styles.route} data-view={view} viewBox={`${x} ${y} ${w} ${h}`} style={{ left: em(x), top: em(y), width: em(w), height: em(h), transformOrigin: `${em(-x)} ${em(-y)}` }}>
        <g fill="none" strokeLinecap="round"><path data-ribbon={view} d={d} stroke="#fff" strokeWidth={width} pathLength="1" strokeDasharray="1 1.1" /><path data-line={view} d={d} stroke="#0d63f6" strokeWidth={width * 0.3} strokeDasharray={dashes(routes[view].length, dash, gap)} /></g>
      </svg>; })}
      <Box className={styles.base} />
      <At y={-1.8}>
        <i className={styles.backWall}><b className={styles.window} /><b className={styles.window} /><b className={styles.board}><CalendarCheck /></b></i>
        <i className={styles.leftWall}><b className={styles.shelf} /><b className={styles.shelf} /></i>
        <i className={styles.backTop} /><i className={styles.leftTop} />
        <i className={styles.rug} />
        <At x={-3} z={-9.6}><Box className={styles.bench} front={<><i className={styles.drawer} /><i className={styles.drawer} /></>} />
          <At x={2} y={-8}><Box className={styles.stand} /><i className={styles.monitor}><b /></i></At>
          <At x={-7.6} y={-8} z={1}><i className={styles.keys} /><i className={styles.lid}><b /></i></At>
        </At>
        <At x={16} z={-10.4}><Box className={styles.pot} /><i className={styles.leaf} /><i className={styles.leaf} /><i className={styles.leaf} /></At>
        <At x={-13.6} z={5} ry={90}><Box className={styles.sofa} /><At z={-2.4} y={-3.4}><Box className={styles.sofaBack} /></At></At>
        <At x={9} z={5}><Box className={styles.counter} front={<i className={styles.stripe} />} /></At>
      </At>
    </div>
    <span className={styles.pin} data-pin style={both(view => at(sampleVisit(1, view).pin))}><svg viewBox="0 0 48 62"><path d="M24 61C22 54 2 42 2 23a22 22 0 0 1 44 0c0 19-20 31-22 38Z" fill="#0d63f6" stroke="#fff" strokeWidth="3" /><circle cx="24" cy="23" r="9" fill="#fff" /></svg></span>
    <Image className={styles.astro} data-walker style={both(view => at(sampleVisit(1, view).astro))} src="/brand/astro-frente.webp" alt="" width={763} height={1261} sizes="150px" />
  </div></div>;
}
