"use client";

import { useState } from "react";

import { useAccion } from "@/components/admin/marco/Avisos";
import { Ayuda, Bloque, Cabecera } from "@/components/admin/ui/Cabecera";
import { Interruptor } from "@/components/admin/ui/Formulario";
import { Badge } from "@/components/ui/Surface";
import { Button, ButtonLink } from "@/components/ui/Button";
import { MasIcon } from "@/components/icons";
import { publicarEvento } from "@/lib/admin/acciones";
import { hora } from "@/lib/admin/formato";
import type { EventoAdmin } from "@/lib/services/operaciones";
import { FormularioEvento } from "./FormularioEvento";

const parte = (iso: string, opciones: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-PR", { ...opciones, timeZone: "America/Puerto_Rico" }).format(new Date(iso));

/**
 * La agenda. Lo que se toca a menudo —publicar y pasar lista— está en la fila;
 * el resto se abre en un cajón.
 *
 * El reparto entre próximos y pasados llega HECHO desde el servidor: aquí
 * dependería del reloj del navegador y de cuándo le toque volver a pintar.
 */
export function PanelEventos({
  proximos,
  pasados,
  puedeGestionar,
}: {
  proximos: EventoAdmin[];
  pasados: EventoAdmin[];
  /** Falso para un empleado: solo ve la lista y entra a marcar asistencia. */
  puedeGestionar: boolean;
}) {
  const [editando, setEditando] = useState<EventoAdmin | "nuevo" | null>(null);
  const fila = (e: EventoAdmin) => (
    <Fila key={e.id} evento={e} onEditar={puedeGestionar ? () => setEditando(e) : undefined} />
  );

  return (
    <>
      <Cabecera
        titulo="Eventos"
        descripcion={
          puedeGestionar
            ? "Lo que publiques sale en la página de Comunidad."
            : "Entra en un evento para pasar lista."
        }
      >
        {puedeGestionar && (
          <Button type="button" onClick={() => setEditando("nuevo")}>
            <MasIcon size={18} />
            Nuevo evento
          </Button>
        )}
      </Cabecera>

      <Bloque titulo="Próximos" total={proximos.length}>
        {proximos.length === 0 ? (
          <p className="py-5 text-text-muted">No hay ninguno programado.</p>
        ) : (
          <ul>{proximos.map(fila)}</ul>
        )}
      </Bloque>

      {pasados.length > 0 && (
        <Bloque titulo="Ya pasaron" total={pasados.length}>
          <ul>{pasados.map(fila)}</ul>
        </Bloque>
      )}

      {puedeGestionar && (
        <Ayuda titulo="Qué pasa con las reservas">
          <p>
            Ocultar un evento lo quita de la web, pero <strong>no cancela</strong> las reservas: quien
            tenía su sitio lo sigue teniendo.
          </p>
          <p>Solo se puede borrar un evento al que no se haya apuntado nadie.</p>
        </Ayuda>
      )}

      {editando && (
        <FormularioEvento
          key={editando === "nuevo" ? "nuevo" : editando.id}
          evento={editando === "nuevo" ? undefined : editando}
          onCerrar={() => setEditando(null)}
        />
      )}
    </>
  );
}

function Fila({ evento: e, onEditar }: { evento: EventoAdmin; onEditar?: () => void }) {
  const { ejecutar, pendiente } = useAccion();
  const ocupadas = e.confirmadas + e.asistieron;
  const lleno = e.aforo !== null && ocupadas >= e.aforo;

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-border py-5">
      <p className="w-14 shrink-0 text-center leading-none">
        <span className="block font-display text-4xl">{parte(e.iniciaAt, { day: "numeric" })}</span>
        <span className="mt-1 block font-semibold text-primary-hover">{parte(e.iniciaAt, { month: "short" })}</span>
      </p>

      <div className="min-w-0 flex-1 md:basis-56">
        <p className="text-xl font-semibold leading-tight">{e.titulo}</p>
        <p className="mt-1 text-text-muted">
          {parte(e.iniciaAt, { weekday: "long" })}, {hora(e.iniciaAt)}
          {e.terminaAt && ` a ${hora(e.terminaAt)}`} · {e.lugar}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-text-muted">
          <span>
            <strong className="text-espresso">{ocupadas}</strong>
            {e.aforo !== null ? ` de ${e.aforo} sitios` : ocupadas === 1 ? " persona" : " personas"}
          </span>
          {lleno && <Badge tono="aviso">Lleno</Badge>}
          {!onEditar && !e.publicado && <Badge tono="neutro">Oculto</Badge>}
        </p>
      </div>

      <div className="flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-2 md:justify-start md:gap-x-5 md:pl-20 xl:w-auto xl:pl-0">
        {onEditar && (
          <Interruptor
            activo={pendiente ? !e.publicado : e.publicado}
            etiqueta={`${e.titulo}: publicado en la web`}
            textoSi="En la web"
            textoNo="Oculto"
            disabled={pendiente}
            onCambio={(publicado) =>
              ejecutar(() =>
                publicarEvento({
                  eventoId: e.id,
                  publicado,
                  reason: publicado ? "Se publica en la web" : "Se oculta de la web",
                })
              )
            }
          />
        )}
        <ButtonLink href={`/admin/eventos/${e.id}`} size="md" variant={onEditar ? "secundario" : "primario"} className="min-h-11">
          Pasar lista
        </ButtonLink>
        {onEditar && (
          <Button type="button" size="md" variant="secundario" className="min-h-11" onClick={onEditar} aria-label={`Editar ${e.titulo}`}>
            Editar
          </Button>
        )}
      </div>
    </li>
  );
}
