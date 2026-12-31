"use client";

import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { whatsappUrl } from "@/components/home/site-data";

export function WhatsAppFloat() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Espera a que termine la portada y se esconde mientras haya una escena fija: ahí ya hay un botón.
    const launch = document.querySelector<HTMLElement>("[data-launch]");
    const scenes = document.querySelectorAll<HTMLElement>("[data-fixed-scene]");
    const update = () => {
      const height = window.innerHeight;
      const started = launch ? launch.getBoundingClientRect().bottom < height * 0.6 : window.scrollY > height * 0.62;
      // Con el valor "wide", la sección solo lo esconde en computadora.
      const wide = window.innerWidth >= 1100;
      const covered = Array.from(scenes).filter(scene => wide || scene.dataset.fixedScene !== "wide").map(scene => scene.getBoundingClientRect()).some(({ top, bottom }) => top < height * 0.7 && bottom > height * 0.6);
      setVisible(started && !covered);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <a href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="Contactar a Space Tech por WhatsApp" className={`whatsapp-float ${visible ? "whatsapp-float-visible" : ""}`}>
      <MessageCircle className="size-5" aria-hidden /><span>Hablemos</span>
    </a>
  );
}
