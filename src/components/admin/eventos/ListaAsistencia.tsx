"use client";

import { useState, useTransition } from "react";

import { CerrarIcon, CheckIcon, LupaIcon } from "@/components/icons";
import { marcarAsistencia } from "@/lib/admin/acciones";
import { normalizar } from "@/lib/admin/formato";
import type { ReservaAdmin } from "@/lib/services/operaciones";
import { cn } from "@/lib/cn";

type Estado = ReservaAdmin["estado"];

/**
 * La lista de la puerta: dos botones grandes por persona.
 *
 * Un toque, sin motivo escrito, y se pinta al momento sin esperar al servidor
 * —se revierte si la llamada falla— porque esto se usa con gente esperando.
 */
export function ListaAsistencia({
  reservas,
  puedeMarcar,
}: {
  reservas: ReservaAdmin[];
  puedeMarcar: boolean;
}) {
  const [estados, setEstados] = useState<Record<string, Estado>>(
    Object.fromEntries(reservas.map((r) => [r.id, r.estado]))
  );
  const [texto, setTexto] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (reservas.length === 0) return <p className="py-5 text-text-muted">Todavía no se ha apuntado nadie.</p>;

  const estadoDe = (r: ReservaAdmin) => estados[r.id] ?? r.estado;
  const vienen = reservas.filter((r) => estadoDe(r) !== "cancelada");
  const llegaron = vienen.filter((r) => estadoDe(r) === "asistio").length;
  const busqueda = normalizar(texto);
  const visibles = reservas.filter((r) => !busqueda || normalizar(`${r.nombre} ${r.email ?? ""}`).includes(busqueda));

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <p className="text-lg" aria-live="polite">
          Llegaron <strong className="font-display text-3xl tabular-nums">{llegaron}</strong> de {vienen.length}
        </p>
        {reservas.length > 8 && (
          <label className="relative min-w-60 flex-1">
            <span className="sr-only">Buscar a una persona</span>
            <LupaIcon size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="search"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Buscar a una persona"
              className="h-[3.25rem] w-full rounded-sm border border-espresso/30 bg-surface pl-12 pr-4 text-lg placeholder:text-text-muted focus:border-terracota focus:outline-none"
            />
          </label>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 font-semibold text-danger">
          {error}
        </p>
      )}

      <ul className="mt-5 border-t-2 border-espresso">
        {visibles.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-b border-border py-3.5">
            <div className="min-w-0 flex-1 basis-52">
              <p className="text-lg font-semibold leading-tight">{r.nombre}</p>
              <p className="truncate text-text-muted">
                {[r.memberId, r.email].filter(Boolean).join(" · ")}
              </p>
            </div>
            {estadoDe(r) === "cancelada" ? (
              <span className="text-text-muted">Canceló su sitio</span>
            ) : puedeMarcar ? (
              <Marcadores
                reservaId={r.id}
                nombre={r.nombre}
                actual={estadoDe(r)}
                onCambio={(estado) => setEstados((s) => ({ ...s, [r.id]: estado }))}
                onError={setError}
              />
            ) : (
              <span>{{ asistio: "Llegó", ausente: "No vino", confirmada: "Apuntada", cancelada: "" }[estadoDe(r)]}</span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function Marcadores({
  reservaId,
  nombre,
  actual,
  onCambio,
  onError,
}: {
  reservaId: string;
  nombre: string;
  actual: Estado;
  onCambio: (estado: Estado) => void;
  onError: (mensaje: string | null) => void;
}) {
  const [pendiente, iniciar] = useTransition();

  function marcar(estado: "asistio" | "ausente") {
    // Si ya está en ese estado, el toque lo deshace: pasar lista incluye equivocarse.
    const destino = actual === estado ? "confirmada" : estado;
    onError(null);
    onCambio(destino);
    iniciar(async () => {
      const r = await marcarAsistencia({ reservaId, estado: destino });
      if (!r.ok) {
        onCambio(actual);
        onError(r.error);
      }
    });
  }

  const base =
    "btn-pill inline-flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap border-[1.5px] px-4 font-semibold transition-colors sm:flex-none";

  return (
    <div className="flex w-full gap-2 sm:w-auto">
      <button
        type="button"
        aria-pressed={actual === "asistio"}
        aria-label={`${nombre} llegó`}
        disabled={pendiente}
        onClick={() => marcar("asistio")}
        className={cn(base, actual === "asistio" ? "border-forest bg-forest text-avena" : "border-espresso/30 hover:border-forest")}
      >
        <CheckIcon size={18} />
        Llegó
      </button>
      <button
        type="button"
        aria-pressed={actual === "ausente"}
        aria-label={`${nombre} no vino`}
        disabled={pendiente}
        onClick={() => marcar("ausente")}
        className={cn(base, actual === "ausente" ? "border-danger bg-danger text-surface" : "border-espresso/30 hover:border-danger")}
      >
        <CerrarIcon size={18} />
        No vino
      </button>
    </div>
  );
}
