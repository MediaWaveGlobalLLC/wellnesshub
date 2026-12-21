import type { ReactNode } from "react";

import { SunBean } from "@/components/SunBean";

/*
  Encabezado de las páginas interiores.

  Entrada con CSS y sin "use client": el texto se ve aunque no se ejecute nada.
  Antes usaba framer-motion partiendo de opacidad 0, y como esa animación no
  llegaba a correr, los títulos de todas las páginas internas quedaban en blanco.
*/
export function PageHero({ title, subtitle }: { title: ReactNode; subtitle?: ReactNode }) {
  return (
    <section className="grain relative overflow-hidden bg-avena pt-[var(--alto-cabecera)] text-espresso">
      <SunBean
        size={620}
        className="pointer-events-none absolute -right-32 top-6 text-mustard/40 sm:right-0"
      />
      <div className="relative mx-auto max-w-[90rem] px-5 pb-14 pt-20 sm:px-8 sm:pb-20 sm:pt-32">
        <h1 className="entrada entrada-1 font-display text-[clamp(3.25rem,10vw,8rem)] leading-[0.9] tracking-[-0.035em]">
          {title}
        </h1>
        {subtitle && (
          <p className="entrada entrada-2 mt-7 max-w-xl text-lg leading-relaxed">{subtitle}</p>
        )}
      </div>
    </section>
  );
}