"use client";

import { useInView } from "framer-motion";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { useRef, useState } from "react";
import Link from "next/link";
import { serviceGroups } from "@/components/home/site-data";
import { ServiceVisual } from "./service-visuals";
import styles from "./services.module.css";

function ServiceRow({ group }: { group: typeof serviceGroups[number] }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-60px 0px", amount: .12 });
  const [selected, setSelected] = useState<number | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const activeIndex = preview ?? selected;
  const activeNeed = activeIndex === null ? null : group.needs[activeIndex];

  return (
    <article
      ref={ref}
      className={styles.row}
      data-service={group.id}
      data-tone={group.tone}
      data-in-view={inView}
      data-engaged={hovered || focused}
      aria-labelledby={`${group.id}-title`}
      onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => { setHovered(false); setPreview(null); }}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
    >
      <header className={styles.brand}>
        <div className={styles.brandName}><span className={styles.icon}><group.icon size={21} strokeWidth={1.5} aria-hidden /></span><p>{group.eyebrow}</p></div>
        <p className={styles.descriptor}>{group.descriptor}</p>
      </header>
      <div className={styles.intro}>
        <h3 id={`${group.id}-title`}>{group.title}</h3>
        <p>{group.description}</p>
      </div>
      <div className={styles.needs} role="group" aria-label={`Necesidades de ${group.eyebrow.split(" / ")[1]}`}>
        {group.needs.map(({ label, icon: Icon }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={selected === index}
            aria-controls={`${group.id}-visual`}
            aria-describedby={group.id === "tech-care" ? "tech-care-note" : undefined}
            data-active={activeIndex === index}
            onClick={() => { setSelected(index); setPreview(null); }}
            onPointerEnter={event => { if (event.pointerType === "mouse") setPreview(index); }}
            onPointerLeave={() => setPreview(null)}
            onFocus={() => setPreview(index)}
            onBlur={() => setPreview(null)}
          >
            <Icon size={20} strokeWidth={1.5} aria-hidden /><span>{label}</span><ArrowRight size={16} className={styles.needArrow} aria-hidden />
          </button>
        ))}
      </div>
      <ServiceVisual category={group.id} focus={activeNeed?.focus ?? "overview"} />
      <div className={styles.actions}>
        <Link href={group.href} className={styles.cta}>{group.cta}<ArrowUpRight size={19} aria-hidden /></Link>
        <details className={styles.details}>
          <summary>Servicios y opciones<Plus size={18} aria-hidden /></summary>
          <ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul>
        </details>
      </div>
    </article>
  );
}

export function Services() {
  return (
    <section id="servicios" aria-labelledby="services-title" className={`services-section section-shell relative overflow-hidden border-t border-white/[0.07] ${styles.section}`}>
      <div className="section-glow section-glow-right" aria-hidden="true" />
      <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-12">
        <div className={styles.heading}>
          <p className={styles.kicker}>Soluciones SpaceTech</p>
          <div><h2 id="services-title">¿Qué necesitas<br /> <span>resolver hoy?</span></h2><p className={styles.lead}>Reparamos y optimizamos tus equipos, construimos tu presencia digital y desarrollamos sistemas para hacer crecer tu negocio.</p></div>
        </div>
        <div className={styles.list}>{serviceGroups.map(group => <ServiceRow key={group.id} group={group} />)}</div>
      </div>
    </section>
  );
}
