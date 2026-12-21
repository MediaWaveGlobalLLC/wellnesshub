"use client";

import { useRef, useState } from "react";
import Image from "next/image";

import { useLang } from "@/lib/i18n";
import { SunBean } from "@/components/SunBean";
import type { ClubPublico } from "@/lib/lealtad/publico";
import { cn } from "@/lib/cn";

/**
 * Qué se consigue con cada cantidad de puntos.
 *
 * Pestañas con el patrón de teclado de WAI-ARIA: flechas para moverse, y solo
 * la activa entra en el orden de tabulación.
 */
export function TablaRecompensas({ recompensas }: { recompensas: ClubPublico["recompensas"] }) {
  const es = useLang().lang === "es";
  const [activa, setActiva] = useState(0);
  const botones = useRef<(HTMLButtonElement | null)[]>([]);
  const r = recompensas[activa];

  function tecla(e: React.KeyboardEvent) {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    const siguiente = (activa + paso + recompensas.length) % recompensas.length;
    setActiva(siguiente);
    botones.current[siguiente]?.focus();
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={es ? "Recompensas por puntos" : "Rewards by points"}
        onKeyDown={tecla}
        className="carril flex border-b border-espresso/20"
      >
        {recompensas.map((x, i) => (
          <button
            key={x.id}
            ref={(n) => {
              botones.current[i] = n;
            }}
            type="button"
            role="tab"
            id={`tab-${x.id}`}
            aria-selected={i === activa}
            aria-controls="panel-recompensa"
            tabIndex={i === activa ? 0 : -1}
            onClick={() => setActiva(i)}
            className={cn(
              "relative min-w-[4.6rem] flex-1 px-1.5 pb-4 pt-2 font-display text-[clamp(1.55rem,4vw,3.4rem)] sm:min-w-28 sm:px-4 leading-none tracking-[-0.02em] transition-colors duration-300",
              i === activa ? "text-espresso" : "text-espresso/65 hover:text-espresso"
            )}
          >
            {x.puntos.toLocaleString("en-US")}
            <span
              aria-hidden
              className={cn(
                "absolute inset-x-0 bottom-0 h-1 bg-terracota transition-transform duration-500",
                i === activa ? "scale-x-100" : "scale-x-0"
              )}
            />
          </button>
        ))}
      </div>

      <div
        id="panel-recompensa"
        role="tabpanel"
        aria-labelledby={`tab-${r.id}`}
        className="grid items-center gap-8 pt-10 md:grid-cols-[1.2fr_1fr] md:gap-14"
      >
        <div
          key={r.id}
          className="pagina-entra relative aspect-[4/3] overflow-hidden rounded-lg bg-avena text-mustard"
        >
          {r.imagen ? (
            <Image
              src={r.imagen.src}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <SunBean size={330} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
          )}
        </div>
        <div>
          <h3 className="font-display text-[clamp(2.25rem,4.4vw,4rem)] leading-none tracking-[-0.03em]">
            {r.nombre}
          </h3>
          {r.descripcion && (
            <p className="mt-4 max-w-sm text-lg leading-relaxed">{r.descripcion}</p>
          )}
          <p className="mt-4 text-text-muted">
            {r.puntos.toLocaleString("en-US")} {es ? "puntos" : "points"}
          </p>
        </div>
      </div>
    </div>
  );
}
