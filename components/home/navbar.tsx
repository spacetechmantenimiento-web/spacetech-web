"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { navItems, quoteWhatsappUrl } from "@/components/home/site-data";

type NavbarProps = {
  items?: ReadonlyArray<{ label: string; href: string }>;
  homeHref?: string;
  /** En páginas interiores: texto del enlace que regresa a la portada. */
  back?: string;
  /** Botón principal del menú. */
  cta?: { label: string; href: string };
};

export function Navbar({ items = navItems, homeHref = "#inicio", back, cta = { label: "Cotizar proyecto", href: quoteWhatsappUrl } }: NavbarProps = {}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <header className={`site-nav fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || open ? "site-nav-scrolled" : ""}`}>
      <nav className="mx-auto flex h-20 max-w-[90rem] items-center justify-between px-5 sm:px-8 lg:px-12">
        <a href={homeHref} aria-label="SpaceTech, Ingeniería Digital. Ir al inicio">
          <BrandLogo />
        </a>

        <div className="hidden items-center gap-8 lg:flex">
          {back && <a href={homeHref} className="nav-link inline-flex items-center gap-1.5"><ArrowLeft className="size-4" aria-hidden />{back}</a>}
          {items.map((item) => (
            <a key={item.href} href={item.href} className="nav-link">{item.label}</a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <a href={cta.href} target="_blank" rel="noreferrer" className="nav-cta hidden sm:inline-flex">
            {cta.label} <ArrowUpRight className="size-4" aria-hidden />
          </a>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="grid size-11 place-items-center rounded-full border border-white/30 text-white lg:hidden"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="border-t border-white/10 bg-noche px-5 pb-6 pt-3 lg:hidden"
          >
            <div className="mx-auto grid max-w-[90rem] gap-1">
              {back && <a href={homeHref} className="flex items-center gap-2 rounded-md px-4 py-3 text-lg font-medium text-white hover:bg-white/10"><ArrowLeft className="size-5" aria-hidden />{back}</a>}
              {items.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setOpen(false)} className="rounded-md px-4 py-3 text-lg font-medium text-white hover:bg-white/10">{item.label}</a>
              ))}
              <a href={cta.href} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-principal px-5 py-3.5 font-semibold text-white">
                {cta.label} <ArrowUpRight className="size-4" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
