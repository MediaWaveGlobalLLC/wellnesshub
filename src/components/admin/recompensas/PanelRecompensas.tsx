"use client";

import Image from "next/image";
import { useState } from "react";

import { useAccion } from "@/components/admin/marco/Avisos";
import { Ayuda, Cabecera } from "@/components/admin/ui/Cabecera";
import { Cajon, CuerpoCajon, PieCajon } from "@/components/admin/ui/Cajon";
import { Espera } from "@/components/admin/ui/Espera";
import { Formulario, SelectorFoto, type Foto } from "@/components/admin/ui/Formulario";
import { Badge } from "@/components/ui/Surface";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field } from "@/components/ui/Field";
import { EmptyState } from "@/components/states";
import { GiftIcon, MasIcon } from "@/components/icons";
import { entregarCanje, guardarRecompensa } from "@/lib/admin/acciones";
import { formatearPuntos } from "@/lib/loyalty";
import type { CanjePendiente, RecompensaAdmin } from "@/lib/services/lealtad-admin";

/**
 * Recompensas: arriba lo que hay que entregar, debajo lo que se ofrece.
 *
 * El permiso los separa —`entregar_recompensa` lo tiene el empleado,
 * `configurar_recompensas` solo la dueña—, así que el mostrador ve la cola y no
 * el botón de editar.
 */
export function PanelRecompensas({
  recompensas,
  pendientes,
  fotos,
  puedeConfigurar,
  puedeEntregar,
}: {
  recompensas: RecompensaAdmin[];
  pendientes: CanjePendiente[];
  fotos: Foto[];
  puedeConfigurar: boolean;
  puedeEntregar: boolean;
}) {
  const [editando, setEditando] = useState<RecompensaAdmin | "nueva" | null>(null);

  return (
    <>
      <Cabecera titulo="Recompensas" descripcion="Pide el código al cliente, comprueba que es el mismo y entrégala.">
        {puedeConfigurar && (
          <Button type="button" onClick={() => setEditando("nueva")}>
            <MasIcon size={18} />
            Nueva recompensa
          </Button>
        )}
      </Cabecera>

      <section>
        <h2 className="flex items-baseline gap-3 border-b-2 border-espresso pb-2.5 font-display text-2xl">
          Por entregar <span className="tabular-nums text-text-muted">{pendientes.length}</span>
        </h2>
        {pendientes.length === 0 ? (
          <p className="py-5 text-text-muted">Nadie está esperando. Los canjes nuevos aparecen solos.</p>
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {pendientes.map((c) => (
              <Canje key={c.id} canje={c} puedeEntregar={puedeEntregar} />
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <h2 className="border-b-2 border-espresso pb-2.5 font-display text-2xl">Lo que se ofrece</h2>
        {recompensas.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              titulo="Todavía no hay recompensas"
              descripcion="Mientras no haya ninguna, los clientes no pueden gastar sus puntos."
            />
          </div>
        ) : (
          <ul>
            {recompensas.map((r) => {
              const foto = fotos.find((f) => f.clave === r.imagenClave);
              return (
                <li key={r.id} className="flex items-center gap-4 border-b border-border py-4">
                  <span className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-surface-muted text-text-muted">
                    {foto ? <Image src={foto.src} alt="" fill sizes="64px" className="object-cover" /> : <GiftIcon size={26} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-semibold leading-tight">
                      {r.nombre}
                      {!r.activa && (
                        <span className="ml-2.5 align-middle"><Badge tono="neutro">Oculta</Badge></span>
                      )}
                    </p>
                    <p className="mt-0.5 text-text-muted">
                      {formatearPuntos(r.costoPuntos)} puntos ·{" "}
                      {r.existencias === null ? "sin límite" : `quedan ${r.existencias}`} · canjeada{" "}
                      {r.vecesCanjeada} {r.vecesCanjeada === 1 ? "vez" : "veces"}
                    </p>
                  </div>
                  {puedeConfigurar && (
                    <Button type="button" size="md" variant="secundario" className="min-h-11" onClick={() => setEditando(r)} aria-label={`Editar ${r.nombre}`}>
                      Editar
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Ayuda titulo="Puntos y saldo no son lo mismo">
        <p>
          Al canjear se descuentan puntos; el <strong>saldo en dinero no se toca</strong>.
        </p>
        <p>
          Entregar no se puede deshacer. Si te equivocaste, devuelve los puntos desde la ficha del
          cliente.
        </p>
      </Ayuda>

      {editando && (
        <CajonRecompensa
          key={editando === "nueva" ? "nueva" : editando.id}
          recompensa={editando === "nueva" ? null : editando}
          fotos={fotos}
          onCerrar={() => setEditando(null)}
        />
      )}
    </>
  );
}

function Canje({ canje: c, puedeEntregar }: { canje: CanjePendiente; puedeEntregar: boolean }) {
  const { ejecutar, pendiente } = useAccion();

  return (
    <li className="rounded-md bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-display text-2xl leading-tight">{c.nombre}</p>
          <p className="mt-1 text-text-muted">
            {c.persona ?? c.email ?? "Sin nombre"} · <Espera desde={c.creado} />
          </p>
        </div>
        <p className="shrink-0 rounded-sm bg-avena px-3 py-1.5 text-xl font-bold tracking-[0.06em]">{c.codigo}</p>
      </div>
      {puedeEntregar && (
        <Button
          type="button"
          variant="forest"
          cargando={pendiente}
          className="mt-5 min-h-14 w-full text-lg"
          onClick={() => ejecutar(() => entregarCanje({ redemptionId: c.id }))}
        >
          Entregada
        </Button>
      )}
    </li>
  );
}

function CajonRecompensa({
  recompensa: r,
  fotos,
  onCerrar,
}: {
  recompensa: RecompensaAdmin | null;
  fotos: Foto[];
  onCerrar: () => void;
}) {
  const { ejecutar, pendiente, error } = useAccion();

  return (
    <Cajon titulo={r ? r.nombre : "Nueva recompensa"} onCerrar={onCerrar}>
      <Formulario
        className="flex flex-1 flex-col"
        onEnviar={(fd) => {
          const nombre = String(fd.get("nombre") ?? "");
          const existencias = String(fd.get("existencias") ?? "").trim();
          ejecutar(
            () =>
              guardarRecompensa({
                rewardId: r?.id,
                nombre,
                descripcion: String(fd.get("descripcion") ?? ""),
                costoPuntos: Number(fd.get("costo")),
                imagenClave: String(fd.get("imagen") ?? ""),
                // Vacío = sin límite. Es lo normal: una bebida gratis no se agota.
                existencias: existencias === "" ? null : Number(existencias),
                orden: Number(fd.get("orden")) || 0,
                activa: fd.get("activa") === "on",
                reason: r ? `Se edita la recompensa ${nombre}` : "Recompensa nueva",
              }),
            onCerrar
          );
        }}
      >
        <CuerpoCajon>
          <Field label="Nombre" name="nombre" required defaultValue={r?.nombre ?? ""} placeholder="Bebida gratis" />
          <Field
            label="¿Cuántos puntos cuesta?"
            name="costo"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            required
            defaultValue={r?.costoPuntos}
            placeholder="500"
          />
          <Field
            label="Descripción (opcional)"
            name="descripcion"
            defaultValue={r?.descripcion ?? ""}
            placeholder="Cualquier bebida de la carta"
          />
          <SelectorFoto fotos={fotos} inicial={r?.imagenClave ?? null} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="¿Cuántas quedan?"
              name="existencias"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              defaultValue={r?.existencias ?? ""}
              placeholder="Sin límite"
              ayuda="Vacío es sin límite."
            />
            <Field
              label="Posición en la lista"
              name="orden"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              defaultValue={r?.orden ?? 0}
              ayuda="El número más bajo sale primero."
            />
          </div>
          <Checkbox name="activa" defaultChecked={r?.activa ?? true} label="Que los clientes la vean" />
        </CuerpoCajon>
        <PieCajon error={error}>
          <Button type="submit" cargando={pendiente}>
            {r ? "Guardar cambios" : "Crear recompensa"}
          </Button>
          <Button type="button" variant="terciario" onClick={onCerrar}>
            Cancelar
          </Button>
        </PieCajon>
      </Formulario>
    </Cajon>
  );
}
