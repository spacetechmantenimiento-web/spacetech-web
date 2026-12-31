"use client";

import dynamic from "next/dynamic";
import { useRef, type ReactNode } from "react";
import { useNear } from "@/components/support/workshop/use-near";
import type { CareCard } from "./care-art";

/** Cada dibujo se descarga cuando su sección se acerca; los textos y botones ya vienen en el HTML. */
const AboutArt = dynamic(() => import("./about-art").then(module => module.AboutArt), { ssr: false });
const OfficeArt = dynamic(() => import("./visit-art").then(module => module.OfficeArt), { ssr: false });
const CareArt = dynamic(() => import("./care-art").then(module => module.CareArt), { ssr: false });
const CareCardArt = dynamic(() => import("./care-art").then(module => module.CareCardArt), { ssr: false });

function Near({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNear(ref);
  return <div ref={ref} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} aria-hidden="true">{near && children}</div>;
}
export const AboutScene = () => <Near><AboutArt /></Near>;
export const OfficeScene = () => <Near><OfficeArt /></Near>;
export const CareScene = () => <Near><CareArt /></Near>;
export const CareCardScene = ({ id }: { id: CareCard }) => <Near><CareCardArt id={id} /></Near>;
