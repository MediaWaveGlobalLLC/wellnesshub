"use client";

import { useRef, type ReactNode } from "react";

import { CON_MOVIMIENTO, gsap, useGSAP } from "@/lib/gsap";

/**
 * Las animaciones de scroll que comparten varias páginas.
 *
 * Las páginas son Server Components y solo ponen la clase; esto las recoge al
 * montar y GSAP las deshace al salir. Todas llevan `scrub`: van y vuelven con
 * la rueda en vez de dispararse una vez.
 */
export function Movimiento({ children }: { children: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const todos = <E extends Element = HTMLElement>(sel: string) =>
        gsap.utils.toArray<E>(sel, raiz.current);

      mm.add(CON_MOVIMIENTO, () => {
        /* Fotos: entran ampliadas y se asientan. */
        todos(".foto-acerca").forEach((foto) => {
          gsap.from(foto, {
            scale: 1.28,
            ease: "none",
            scrollTrigger: {
              trigger: foto.parentElement,
              start: "top bottom",
              end: "center center",
              scrub: true,
            },
          });
        });

        /* Plantas: los trazos se dibujan de la tierra hacia arriba. */
        todos<SVGElement>(".planta").forEach((planta) => {
          gsap.from(planta.querySelectorAll("path, ellipse, line"), {
            drawSVG: "0%",
            ease: "power1.inOut",
            stagger: 0.12,
            scrollTrigger: { trigger: planta, start: "top 88%", end: "top 32%", scrub: 0.6 },
          });
        });

        /* Manifiesto: se lee palabra a palabra mientras la isla avanza. */
        todos(".manifiesto").forEach((m) => {
          gsap.from(m.querySelectorAll(".palabra"), {
            opacity: 0.16,
            ease: "none",
            stagger: 0.5,
            scrollTrigger: { trigger: m, start: "top 35%", end: "bottom 115%", scrub: 0.4 },
          });
          gsap.fromTo(
            m.querySelector(".isla"),
            { xPercent: 14, scale: 0.84 },
            {
              xPercent: -4,
              scale: 1.06,
              ease: "none",
              scrollTrigger: { trigger: m, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });

        /* Tarjetas del carril: suben en cascada, algo torcidas. */
        todos(".cartas").forEach((lista) => {
          gsap.from(lista.children, {
            y: 160,
            rotation: 5,
            duration: 1.1,
            ease: "power3.out",
            stagger: 0.09,
            scrollTrigger: { trigger: lista, start: "top 88%", once: true },
          });
        });

        /* Gift cards: salen de una sola pila y se abren en abanico. */
        todos(".abanico").forEach((a) => {
          gsap.from(a.children, {
            rotation: 0,
            x: 0,
            y: 0,
            ease: "none",
            scrollTrigger: { trigger: a, start: "top 85%", end: "center 45%", scrub: 0.6 },
          });
        });

        /* Logotipo del pie: emerge del suelo. */
        todos(".logo-sube").forEach((logo) => {
          gsap.from(logo, {
            yPercent: 55,
            ease: "none",
            scrollTrigger: {
              trigger: logo.parentElement,
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          });
        });
      });

      /* Campañas apiladas: la que queda debajo retrocede. Solo donde se apilan. */
      mm.add(`${CON_MOVIMIENTO} and (min-width: 1024px)`, () => {
        const bloques = todos(".bloque-pila");
        bloques.slice(0, -1).forEach((bloque, i) => {
          gsap.to(bloque, {
            scale: 0.92,
            ease: "none",
            scrollTrigger: {
              trigger: bloques[i + 1],
              start: "top bottom",
              end: "top top+=76",
              scrub: true,
            },
          });
        });
      });
    },
    { scope: raiz }
  );

  return <div ref={raiz}>{children}</div>;
}
