"use client";

import type { ReactNode } from "react";

import { useAccion } from "@/components/admin/marco/Avisos";
import { Espera } from "@/components/admin/ui/Espera";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/states";
import { BagIcon } from "@/components/icons";
import { avanzarPedido } from "@/lib/admin/acciones";
import { hora } from "@/lib/admin/formato";
import { formatearDolares } from "@/lib/loyalty";
import type { PedidoEnCola } from "@/lib/services/operaciones";

/**
 * La cola del mostrador: dos columnas y un botón grande por pedido.
 *
 * Un pedido entra en «Nuevos», pasa a «Preparando» cuando alguien lo empieza y
 * desaparece al entregarlo. Solo hacia delante.
 */
export function ColaPedidos({ pedidos }: { pedidos: PedidoEnCola[] }) {
  if (pedidos.length === 0) {
    return (
      <EmptyState
        icono={<BagIcon size={40} className="mx-auto" />}
        titulo="No hay pedidos en cola"
        descripcion="Cuando alguien pague un pedido en la web, aparecerá aquí sin recargar la página."
      />
    );
  }

  const nuevos = pedidos.filter((p) => p.estado === "pagado");
  const preparando = pedidos.filter((p) => p.estado === "preparando");

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-6">
      <Columna titulo="Nuevos" total={nuevos.length} vacio="Ningún pedido nuevo.">
        {nuevos.map((p) => (
          <Pedido key={p.id} pedido={p} />
        ))}
      </Columna>
      <Columna titulo="Preparando" total={preparando.length} vacio="Nada en preparación.">
        {preparando.map((p) => (
          <Pedido key={p.id} pedido={p} />
        ))}
      </Columna>
    </div>
  );
}

function Columna({
  titulo,
  total,
  vacio,
  children,
}: {
  titulo: string;
  total: number;
  vacio: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-4 flex items-baseline gap-3 border-b-2 border-espresso pb-2.5 font-display text-2xl">
        {titulo}
        <span className="tabular-nums text-text-muted">{total}</span>
      </h2>
      {total === 0 ? <p className="py-3 text-text-muted">{vacio}</p> : <ul className="space-y-4">{children}</ul>}
    </section>
  );
}

function Pedido({ pedido: p }: { pedido: PedidoEnCola }) {
  const { ejecutar, pendiente } = useAccion();
  const nuevo = p.estado === "pagado";
  const pasar = (estado: "preparando" | "entregado") =>
    ejecutar(() => avanzarPedido({ orderId: p.id, estado }));

  return (
    <li className="rounded-md bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate font-display text-2xl leading-tight">{p.persona ?? p.email ?? "Sin nombre"}</p>
          <p className="mt-1 text-text-muted">
            {p.numero}
            {p.pagado && ` · ${hora(p.pagado)}`}
          </p>
        </div>
        <Espera desde={p.pagado} className="shrink-0 pt-1 text-lg" />
      </div>

      {p.lineas && (
        <ul className="mt-4 space-y-1.5 border-t border-border pt-4 text-lg leading-snug">
          {p.lineas.split(" · ").map((linea, i) => {
            const [, cantidad, nombre] = /^(\d+)×\s*(.+)$/.exec(linea) ?? [null, null, linea];
            return (
              <li key={i} className="flex gap-3">
                {cantidad && <strong className="min-w-7 tabular-nums text-primary-hover">{cantidad}×</strong>}
                <span>{nombre}</span>
              </li>
            );
          })}
        </ul>
      )}

      {/* La propina se dice aparte: una propina que nadie ve es una que nadie reparte. */}
      <p className="mt-4 text-text-muted">
        {formatearDolares(p.totalCents)}
        {p.metodoPago && (p.metodoPago === "wallet" ? ", pagado con saldo" : ", pagado con tarjeta")}
        {p.propinaCents > 0 && (
          <strong className="text-espresso"> · propina {formatearDolares(p.propinaCents)}</strong>
        )}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
        <Button
          type="button"
          variant={nuevo ? "primario" : "forest"}
          cargando={pendiente}
          className="min-h-14 flex-1 text-lg"
          onClick={() => pasar(nuevo ? "preparando" : "entregado")}
        >
          {nuevo ? "Empezar" : "Entregado"}
        </Button>
        {nuevo && (
          <button
            type="button"
            disabled={pendiente}
            onClick={() => pasar("entregado")}
            className="min-h-11 font-semibold underline underline-offset-4 disabled:opacity-50"
          >
            Ya lo entregué
          </button>
        )}
      </div>
    </li>
  );
}
