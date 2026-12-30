import type { CSSProperties, ReactNode } from "react";
import { Laptop, type Place } from "./laptop";
import { laptopPose, laptopTags, project, type Camera, type LaptopScene, type Part, type Pose, type Tag } from "./poses";
import { OffScreen, ProposalScreen, VerifiedScreen } from "./screens";
import styles from "./stage.module.css";

const em = (value: number) => `${+value.toFixed(3)}em`;
const partTransform = ({ at, turn = [0, 0, 0], scale = 1 }: Part) => `translate3d(${at.map(em).join(",")}) rotateX(${turn[0]}deg) rotateY(${turn[1]}deg) rotateZ(${turn[2]}deg) scale(${scale})`;
const rigTransform = ({ x, y, scale, rx, ry }: Camera) => `translate3d(${em(x)},${em(y)},0) scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg)`;

/** Línea guía y etiqueta, dibujadas en plano sobre la escena para que nada las corte. Con cámara fija, se coloca sola. */
export function Guide({ tag: { text, on, to: [dx, dy] }, camera, wide, ...data }: { tag: Tag; camera?: Camera; wide: boolean; [data: `data-${string}`]: string }) {
  const spot = camera && project(on, camera);
  return <span className={styles.guide} data-wide={wide} data-side={dx < 0 ? "left" : "right"} {...data} style={spot && { transform: `translate(${em(spot.x)},${em(spot.y)})` }}>
    <i style={{ width: em(Math.hypot(dx, dy)), transform: `rotate(${(Math.atan2(dy, dx) * 180 / Math.PI).toFixed(1)}deg)` }} />
    <span style={{ transform: `translate(${em(dx)},${em(dy)})` }}><b>{text}</b></span>
  </span>;
}

export type StageProps = { wide: Pose; tall: Pose; tags?: { wide: Tag[]; tall: Tag[] }; screen: ReactNode; live?: boolean; effect?: string; className?: string };

/**
 * La laptop en una pose. Cada pieza lleva sus dos posiciones (computadora y celular) y el CSS elige.
 * Con `live`, al cambiar de pose todo viaja con transiciones de CSS: React solo cambia los valores.
 */
export function LaptopStage({ wide, tall, tags, screen, live, effect, className = "" }: StageProps) {
  const place: Place = name => {
    const [big, small] = [wide.parts[name], tall.parts[name]];
    return {
      "data-live": live || undefined, "data-lit": big.lit, "data-dim": big.dim, "data-hide": big.hide ?? false, "data-away": big.away,
      style: { "--wide": partTransform(big), "--tall": partTransform(small) } as CSSProperties
    };
  };
  return <div className={`${styles.object} ${className}`} data-effect={effect} aria-hidden="true">
    <div className={styles.rig} data-live={live || undefined} style={{ "--wide": rigTransform(wide.camera), "--tall": rigTransform(tall.camera) } as CSSProperties}>
      <div className={styles.layer} {...place("shadow")}><i className={styles.shadow} /></div>
      <Laptop screen={screen} place={place} />
      <div className={styles.layer} {...place("beam")}><i className={styles.beam} /></div>
    </div>
    {tags && ([[tags.wide, wide, true], [tags.tall, tall, false]] as const).flatMap(([list, pose, isWide]) => list.map(tag => <Guide key={`${effect}${isWide}${tag.text}`} tag={tag} camera={pose.camera} wide={isWide} />))}
  </div>;
}

/** Una escena de la película, quieta: para quien pide menos movimiento. */
export function StillScene({ scene }: { scene: LaptopScene }) {
  const screens: Record<LaptopScene, ReactNode> = { revisamos: <OffScreen />, proponemos: <ProposalScreen />, reparamos: <OffScreen />, verificamos: <VerifiedScreen /> };
  return <LaptopStage wide={laptopPose(scene, true)} tall={laptopPose(scene, false)} tags={{ wide: laptopTags(scene, true), tall: laptopTags(scene, false) }} screen={screens[scene]} />;
}
