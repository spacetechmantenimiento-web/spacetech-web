import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/** Versión provisional: el bloque definitivo de soporte llega en la Fase 3. */
export function SupportSection() {
  return (
    <section id="soporte" aria-labelledby="support-title" className="bg-claro py-28 text-profundo sm:py-36">
      <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-12">
        <h2 id="support-title" className="font-display text-4xl font-semibold tracking-tight sm:text-6xl">Soporte técnico</h2>
        <p className="mt-6 max-w-xl text-lg leading-8">Diagnóstico, mantenimiento, reparación y armado de PC para tu negocio o tu casa.</p>
        <Link href="/soporte-tecnico" className="primary-action mt-9">Conocer soporte técnico <ArrowUpRight className="size-5" aria-hidden /></Link>
      </div>
    </section>
  );
}
