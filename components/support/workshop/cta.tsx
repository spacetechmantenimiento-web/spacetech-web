import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./sections.module.css";

export const Cta = ({ href, children }: { href: string; children: ReactNode }) => <a className={styles.cta} href={href} target="_blank" rel="noreferrer">{children}<ArrowUpRight aria-hidden /></a>;
