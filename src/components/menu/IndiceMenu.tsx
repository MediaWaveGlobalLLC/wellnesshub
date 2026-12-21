"use client";

import { useEffect, useState } from "react";

import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/cn";

type Entrada = { slug: string; nombre: string; pronto: boolean };

/**
 * Índice de la carta: columna fija en escritorio, tira deslizable en teléfono.
 *
 * Marca la sección que se está leyendo. Son enlaces a anclas, así que sin
 * JavaScript sigue llevando a cada sitio.
 */
export function IndiceMenu({ secciones }: { secciones: Entrada[] }) {
  const es = useLang().lang === "es";
  const [activa, setActiva] = useState(secciones[0]?.slug);

  useEffect(() => {
    const nodos = secciones
      .map((s) => document.getElementById(s.slug))
      .filter((n): n is HTMLElement => n !== null);

    // La sección activa es la que cruza una línea a un tercio de la pantalla.
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) setActiva(e.target.id);
      },
      { rootMargin: "-33% 0px -66% 0px" }
    );
    nodos.forEach((n) => observador.observe(n));
    return () => observador.disconnect();
  }, [secciones]);

  // En la tira del teléfono, la activa se trae a la vista sin mover la página.
  useEffect(() => {
    const enlace = document.querySelector<HTMLElement>(`[data-indice="${activa}"]`);
    const tira = enlace?.closest("ul");
    if (enlace && tira && tira.scrollWidth > tira.clientWidth) {
      tira.scrollTo({ left: enlace.offsetLeft - 20, behavior: "smooth" });
    }
  }, [activa]);

  const grupos = [
    { titulo: es ? "Para pedir hoy" : "Order today", lista: secciones.filter((s) => !s.pronto) },
    { titulo: es ? "Próximamente" : "Coming soon", lista: secciones.filter((s) => s.pronto) },
  ].filter((g) => g.lista.length > 0);

  return (
    <nav
      aria-label={es ? "Secciones de la carta" : "Menu sections"}
      className="sticky top-[var(--alto-cabecera)] z-20 -mx-5 border-b border-espresso/15 bg-surface sm:-mx-8 lg:top-[calc(var(--alto-cabecera)+3rem)] lg:mx-0 lg:self-start lg:border-0"
    >
      <ul className="carril relative flex gap-7 px-5 sm:px-8 lg:block lg:overflow-visible lg:px-0">
        {grupos.map((g) => (
          <li key={g.titulo} className="contents lg:mb-9 lg:block">
            <p className="hidden font-display text-xl lg:mb-3 lg:block">{g.titulo}</p>
            {g.lista.map((s) => (
              <a
                key={s.slug}
                href={`#${s.slug}`}
                data-indice={s.slug}
                aria-current={activa === s.slug ? "true" : undefined}
                className={cn(
                  "relative block shrink-0 whitespace-nowrap py-3.5 transition-colors duration-300 hover:text-espresso lg:whitespace-normal lg:py-1.5 lg:pl-5",
                  activa === s.slug ? "font-semibold text-espresso" : "text-text-muted"
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-1 bg-terracota transition-transform duration-300 lg:inset-x-auto lg:inset-y-1 lg:left-0 lg:h-auto lg:w-1",
                    activa === s.slug ? "scale-100" : "scale-x-0 lg:scale-x-100 lg:scale-y-0"
                  )}
                />
                {s.nombre}
              </a>
            ))}
          </li>
        ))}
      </ul>
    </nav>
  );
}
