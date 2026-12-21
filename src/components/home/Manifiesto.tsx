"use client";

import Image from "next/image";

import { useLang } from "@/lib/i18n";
import { MANIFIESTO } from "@/lib/site";
import { BRAND_ASSETS } from "@/lib/brand-assets.generated";

/**
 * El manifiesto del Brand Book, que se va leyendo con el scroll sobre la isla
 * hecha de granos. Sin soporte de animación por scroll es un bloque normal con
 * el texto completo.
 */
export function Manifiesto() {
  const { t } = useLang();
  const palabras = t(MANIFIESTO.completo).split(" ");

  return (
    <section className="manifiesto bg-avena text-espresso">
      <div className="manifiesto-dentro flex flex-col justify-center overflow-hidden py-24">
        <p
          className="mx-auto max-w-[78rem] px-5 font-display text-[clamp(1.9rem,4.4vw,4.2rem)] leading-[1.12] tracking-[-0.02em] sm:px-8"
          style={{ "--total": palabras.length } as React.CSSProperties}
        >
          {palabras.map((p, i) => (
            <span key={i} className="palabra" style={{ "--i": i } as React.CSSProperties}>
              {p}{" "}
            </span>
          ))}
        </p>
        {/* El archivo trae la isla en una franja de un lienzo 4:3: se recorta. */}
        <div className="isla pointer-events-none relative mx-auto mt-10 aspect-[1513/405] w-[min(90vw,58rem)] overflow-hidden">
          <Image
            src={BRAND_ASSETS.puertoRicoCoffeeBeans.src}
            alt=""
            width={1600}
            height={1195}
            sizes="(max-width: 1024px) 98vw, 62rem"
            className="absolute left-[-3%] top-[-103%] w-[105.75%] max-w-none"
          />
        </div>
      </div>
    </section>
  );
}
