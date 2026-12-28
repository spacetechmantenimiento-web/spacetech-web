import Image from "next/image";

/** Símbolo + nombre. `onLight` usa la versión a color para fondos claros. */
export function BrandLogo({ onLight = false }: { onLight?: boolean }) {
  return (
    <span className={`brand-logo ${onLight ? "brand-logo-light" : ""}`}>
      <Image src={onLight ? "/brand/logo-simbolo.webp" : "/brand/logo-simbolo-blanco.webp"} alt="" width={160} height={127} sizes="48px" unoptimized />
      <span>
        <span className="brand-name">SPACE<b>TECH</b></span>
        <span className="brand-tag">INGENIERÍA DIGITAL</span>
      </span>
    </span>
  );
}
