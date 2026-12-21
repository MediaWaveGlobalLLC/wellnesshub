"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import { CON_MOVIMIENTO, gsap, SplitText, useGSAP } from "@/lib/gsap";
import { useLang } from "@/lib/i18n";
import { BRAND_ASSETS } from "@/lib/brand-assets.generated";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/**
 * Hero de la portada — DEC-016.
 *
 * El lema oficial a todo lo ancho y el vaso de pie sobre la segunda palabra.
 * Tres escenas —los dos, café, matcha— que cambian de color abriéndose en
 * círculo desde el producto, mientras el vaso nuevo cae y la palabra acusa el
 * golpe letra a letra.
 *
 * Avanza solo hasta que alguien elige una escena; a partir de ahí se queda
 * quieto. Con `prefers-reduced-motion` no avanza nunca.
 */
const ESCENAS = [
  {
    id: "duo",
    es: "Los dos",
    en: "Both",
    fondo: "var(--color-avena)",
    texto: "var(--color-espresso)",
    imagen: BRAND_ASSETS.coffeeMatchaSplashDuo,
    // Los dos vasos con su salpicadura son el doble de anchos: van algo menores.
    alto: "h-full lg:h-[71%] lg:translate-x-[3%]",
  },
  {
    id: "cafe",
    es: "Café",
    en: "Coffee",
    fondo: "var(--color-forest)",
    texto: "var(--color-avena)",
    imagen: BRAND_ASSETS.hotCoffeeCup,
    alto: "h-full",
  },
  {
    id: "matcha",
    es: "Matcha",
    en: "Matcha",
    fondo: "var(--color-terracota)",
    texto: "var(--color-surface)",
    imagen: BRAND_ASSETS.icedMatchaCup,
    alto: "h-full",
  },
] as const;

const PAUSA_MS = 6500;

export function Hero() {
  const { lang } = useLang();
  const es = lang === "es";
  const [{ actual, previa }, setEscena] = useState({ actual: 0, previa: 0 });
  const [auto, setAuto] = useState(true);
  const seccion = useRef<HTMLElement>(null);
  const letras = useRef<Element[]>([]);

  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const reloj = setInterval(() => {
      if (document.hidden) return;
      setEscena((e) => ({ actual: (e.actual + 1) % ESCENAS.length, previa: e.actual }));
    }, PAUSA_MS);
    return () => clearInterval(reloj);
  }, [auto]);

  /* Al bajar, el lema se abre y el producto sube más deprisa que la página. */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(CON_MOVIMIENTO, () => {
        const partido = SplitText.create(".palabra-suelo", { type: "chars", aria: "none" });
        letras.current = partido.chars;

        const salida = {
          trigger: seccion.current,
          start: "top top+=140",
          end: "bottom top",
          scrub: true,
        };
        gsap.to(".hero-sube", { yPercent: -34, rotation: 7, ease: "none", scrollTrigger: salida });
        gsap.to(".palabra-cielo", { xPercent: -9, ease: "none", scrollTrigger: salida });
        gsap.to(".palabra-suelo", { xPercent: 7, ease: "none", scrollTrigger: salida });

        return () => {
          letras.current = [];
          partido.revert();
        };
      });
    },
    { scope: seccion }
  );

  /* Cambio de escena: uno sale lanzado, el otro cae y se asienta. */
  useGSAP(
    () => {
      if (actual === previa || !window.matchMedia(CON_MOVIMIENTO).matches) return;
      const productos = gsap.utils.toArray<HTMLElement>(".hero-producto", seccion.current);
      const GOLPE = 0.92;

      gsap
        .timeline()
        .fromTo(
          productos[previa],
          { visibility: "visible", yPercent: 0, rotation: 0 },
          { yPercent: -150, rotation: -26, duration: 0.6, ease: "power2.in" }
        )
        .set(productos[previa], { visibility: "hidden" })
        .fromTo(
          productos[actual],
          { yPercent: -160, rotation: 13 },
          { yPercent: 0, rotation: 0, duration: 0.5, ease: "power2.in" },
          GOLPE - 0.5
        )
        .to(
          productos[actual],
          { scaleY: 0.93, scaleX: 1.05, duration: 0.09, ease: "power1.out" },
          GOLPE
        )
        .to(
          productos[actual],
          { scaleY: 1, scaleX: 1, duration: 1, ease: "elastic.out(1, 0.42)" },
          GOLPE + 0.09
        )
        .to(
          letras.current,
          {
            keyframes: [
              { yPercent: 7, duration: 0.1, ease: "power1.out" },
              { yPercent: 0, duration: 0.9, ease: "elastic.out(1.1, 0.4)" },
            ],
            stagger: { each: 0.028, from: 7 },
          },
          GOLPE
        );
    },
    { dependencies: [actual, previa], scope: seccion, revertOnUpdate: true }
  );

  function elegir(i: number) {
    setAuto(false);
    setEscena((e) => (e.actual === i ? e : { actual: i, previa: e.actual }));
  }

  /* El producto sigue al puntero unos píxeles. Se escribe en variables CSS para
     no volver a renderizar en cada movimiento. */
  function mover(e: React.PointerEvent) {
    const nodo = seccion.current;
    if (!nodo || e.pointerType !== "mouse") return;
    nodo.style.setProperty("--px", String(e.clientX / window.innerWidth - 0.5));
    nodo.style.setProperty("--py", String(e.clientY / window.innerHeight - 0.5));
  }

  const escena = ESCENAS[actual];

  return (
    <section
      ref={seccion}
      onPointerMove={mover}
      className="hero-escena relative isolate flex min-h-[calc(100svh-var(--alto-cabecera)-4rem)] flex-col overflow-hidden"
      style={{ backgroundColor: ESCENAS[previa].fondo, color: escena.texto }}
    >
      <div
        key={escena.id}
        aria-hidden
        className={cn("absolute inset-0 -z-10", actual !== previa && "hero-capa-entra")}
        style={{ backgroundColor: escena.fondo }}
      />

      <div className="mx-auto flex w-full max-w-[129rem] flex-1 flex-col px-5 pb-7 sm:px-8 sm:pb-9">
        <div className="hero-titular relative flex flex-1 flex-col justify-end font-display">
          <div aria-hidden className="hero-puntero">
            <div className="hero-sube absolute inset-0">
            {ESCENAS.map((s, i) => (
              <div
                key={s.id}
                data-activo={i === actual}
                className="hero-producto absolute inset-0 flex items-end justify-center"
              >
                <Image
                  src={s.imagen.src}
                  alt=""
                  width={s.imagen.width}
                  height={s.imagen.height}
                  priority={i === 0}
                  sizes="(max-width: 1024px) 120vw, 60vw"
                  className={cn("flota w-auto max-w-none", s.alto)}
                />
              </div>
            ))}
            </div>
          </div>

          {/* Partido en letras se deletrearía: el nombre lo pone el título entero. */}
          <h1 className="relative" aria-label="Siembra bienestar.">
            <span aria-hidden className="linea-titular palabra-cielo">
              <span className="letra" style={{ "--i": 1 } as React.CSSProperties}>
                Siembra
              </span>
            </span>{" "}
            <span aria-hidden className="linea-titular palabra-suelo">
              <span className="letra" style={{ "--i": 4 } as React.CSSProperties}>
                bienestar.
              </span>
            </span>
          </h1>
        </div>

        <div className="mt-6 flex flex-col gap-6 sm:mt-8 lg:flex-row lg:items-center lg:justify-between">
          <p className="entrada entrada-2 max-w-lg text-lg leading-snug sm:text-xl">
            {es
              ? "Cosecha tu mejor versión. Café de especialidad y matcha en Condado, San Juan."
              : "Harvest your best version. Specialty coffee and matcha in Condado, San Juan."}
          </p>

          <div className="entrada entrada-3 flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
            <div
              role="group"
              aria-label={es ? "Cambia la escena" : "Change the scene"}
              className="flex gap-6"
            >
              {ESCENAS.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => elegir(i)}
                  aria-pressed={i === actual}
                  className="relative min-h-11 text-base font-semibold"
                >
                  {es ? s.es : s.en}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-x-0 bottom-1.5 h-0.5 origin-left bg-current transition-transform duration-500",
                      i === actual ? "scale-x-100" : "scale-x-0"
                    )}
                  />
                </button>
              ))}
            </div>
            <ButtonLink href="/menu" variant="claro">
              {es ? "Ver el menú" : "See the menu"}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
