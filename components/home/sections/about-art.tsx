"use client";

import Image from "next/image";
import { Store } from "lucide-react";
import { useRef, type CSSProperties } from "react";
import { Box } from "@/components/home/solutions/solids";
import { project } from "@/components/support/workshop/poses";
import { baseEdge, floorAngle, ORBIT, sampleAbout, shopCameras, views, type View } from "./choreography";
import { useShortScene } from "./use-short-scene";
import styles from "./about.module.css";

const em = (value: number) => `${value.toFixed(2)}em`;
const both = (make: (view: View) => string) => Object.fromEntries(views.map(view => [`--${view}`, make(view)])) as CSSProperties;
const at = ({ x, y }: { x: number; y: number }) => `translate(${em(x)},${em(y)})`;
/** Acostados en el piso, a distintas alturas mínimas: Safari no distingue dos planos que coinciden. */
const node = (x: number, z: number) => `translate3d(${em(x)},-.3em,${em(z)}) rotateX(90deg)`;
const count = [0, 1, 2, 3];

/** Local de dos pisos, con toldo y terraza. Sus ventanas se encienden con cada conexión. */
function Shop() {
  return <>
    <Box className={styles.ground} front={<><i className={styles.showcase} /><i className={styles.door} /></>} side={<><i className={styles.sideWindow} /><i className={styles.sideWindow} /></>} />
    <div className={styles.upper}><Box className={styles.floor2} front={<><i className={styles.pane} data-turn="1" /><i className={styles.pane} data-turn="2" /><i className={styles.pane} data-turn="3" /></>} side={<><i className={styles.pane} data-turn="4" /><i className={styles.pane} data-turn="4" /></>} top={<i className={styles.roofBox} />} /></div>
    <i className={styles.awning} /><i className={styles.valance} />
  </>;
}

export function AboutArt() {
  const scene = useRef<HTMLDivElement>(null);
  useShortScene(scene, (progress, view, write, section) => {
    const { modules, lit, astro } = sampleAbout(progress, view);
    const all = (name: string) => section.querySelectorAll<HTMLElement>(`[data-${name}]`);
    const [labels, nodes, lines] = [all("module"), all("node"), all(`line="${view}"`)];
    modules.forEach(({ x, z, label, show, line }, index) => {
      write(labels[index], "transform", at(label));
      write(labels[index], "opacity", show);
      write(nodes[index], "transform", node(x, z));
      write(nodes[index], "opacity", show);
      write(lines[index], "transform", `scaleX(${line.toFixed(4)})`);
    });
    if (scene.current && scene.current.dataset.lit !== String(lit)) scene.current.dataset.lit = String(lit);
    const [host] = all("host");
    write(host, "transform", `${at(astro)} scale(${astro.scale.toFixed(4)})`);
    write(host, "opacity", astro.show);
  });

  return <div ref={scene} className={styles.scenery} data-lit="4"><div className={styles.object}>
    <div className={styles.rig} style={both(view => { const { scale, rx, ry } = shopCameras[view]; return `scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg)`; })}>
      <svg className={styles.orbit} viewBox="-50 -50 100 100"><circle r="43" fill="#eaf1fe" /><circle r={ORBIT} fill="#f7faff" stroke="#a9c5fb" strokeWidth=".5" strokeDasharray="1.6 1.5" /><rect x="-15.5" y="-15" width="31" height="30" rx="4" fill="#cfdffc" /></svg>
      {views.flatMap(view => count.map(index => { const angle = floorAngle(index, view), from = baseEdge(angle); return <i key={`${view}${index}`} className={styles.spoke} data-view={view} data-index={index} style={{ width: em(ORBIT - from), transform: `translateY(-.15em) rotateX(90deg) rotateZ(${angle}deg) translateX(${em(from)})` }}><b data-line={view} /></i>; }))}
      {count.map(index => <i key={index} className={styles.node} data-node data-index={index} style={both(view => { const { x, z } = sampleAbout(1, view).modules[index]; return node(x, z); })}><b /></i>)}
      <Box className={styles.base} />
      <div className={styles.shop}><Shop /></div>
    </div>
    <span className={styles.sign} style={both(view => at(project([0, -31, 0], shopCameras[view])))}><Store /></span>
    <Image className={styles.astro} data-host style={both(view => at(sampleAbout(1, view).astro))} src="/brand/astro-frente.webp" alt="" width={763} height={1261} sizes="120px" />
  </div></div>;
}
