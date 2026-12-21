"use client";

import { useRef } from "react";

import { CON_MOVIMIENTO, gsap, SplitText, useGSAP } from "@/lib/gsap";
import { useLang } from "@/lib/i18n";

/**
 * Titular bilingüe que sube línea a línea al entrar en pantalla.
 *
 * Es un componente y no una clase porque SplitText sustituye los nodos de
 * texto: con `key={lang}` React crea un titular nuevo al cambiar de idioma en
 * vez de intentar actualizar uno que ya no reconoce.
 */
export function Titular({ es, en, className }: { es: string; en: string; className?: string }) {
  const { lang } = useLang();
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(CON_MOVIMIENTO, () => {
        // `autoSplit` vuelve a partir cuando carga la fuente o cambia el ancho.
        const partido = SplitText.create(ref.current, {
          type: "lines",
          mask: "lines",
          linesClass: "linea",
          autoSplit: true,
          onSplit: (s) =>
            gsap.from(s.lines, {
              yPercent: 130,
              duration: 1.1,
              ease: "power4.out",
              stagger: 0.11,
              scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
            }),
        });
        return () => partido.revert();
      });
    },
    { dependencies: [lang], revertOnUpdate: true }
  );

  return (
    <h2 key={lang} ref={ref} className={className}>
      {lang === "es" ? es : en}
    </h2>
  );
}
