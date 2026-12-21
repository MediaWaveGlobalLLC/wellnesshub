"use client";

import { useAccion } from "@/components/admin/marco/Avisos";
import { aplicarRegla } from "@/lib/admin/acciones";
import type { ReglaLealtad } from "@/lib/lealtad/tipos";
import { formatearPuntos } from "@/lib/loyalty";

/**
 * Los puntos de una regla, a un toque, desde la ficha de la persona.
 *
 * Lo usa el MOSTRADOR, y por eso no hay ni importe ni motivo que escribir: los
 * puntos salen de la regla. Un empleado no puede regalar mil puntos porque no
 * existe el campo donde escribir mil; para una cantidad arbitraria sigue
 * haciendo falta el ajuste de puntos, que es de la dueña.
 */
export function BotonesRegla({
  userId,
  reglas,
}: {
  userId: string;
  /** Ya filtradas a las manuales y activas por la página. */
  reglas: ReglaLealtad[];
}) {
  const { ejecutar, pendiente } = useAccion();

  if (reglas.length === 0) {
    return (
      <p className="text-text-muted">
        Ahora mismo no hay ninguna regla que se dé a mano. Se activan en «Puntos y niveles».
      </p>
    );
  }

  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {reglas.map((r) => (
        <button
          key={r.clave}
          type="button"
          disabled={pendiente}
          onClick={() => ejecutar(() => aplicarRegla({ userId, clave: r.clave }))}
          className="btn-pill flex min-h-14 items-center justify-between gap-3 border-[1.5px] border-espresso/30 px-4 text-left font-semibold transition-colors hover:border-forest hover:bg-forest hover:text-avena active:translate-y-px disabled:opacity-50"
        >
          {r.etiqueta}
          <span className="shrink-0 font-display text-xl">+{formatearPuntos(r.puntos)}</span>
        </button>
      ))}
    </div>
  );
}
