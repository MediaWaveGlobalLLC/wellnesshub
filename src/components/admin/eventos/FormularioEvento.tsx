"use client";

import { useAccion } from "@/components/admin/marco/Avisos";
import { Cajon, CuerpoCajon, PieCajon } from "@/components/admin/ui/Cajon";
import { Textarea } from "@/components/admin/ui/Campos";
import { BotonConfirmar, Formulario } from "@/components/admin/ui/Formulario";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field } from "@/components/ui/Field";
import { PapeleraIcon } from "@/components/icons";
import { borrarEvento, crearEvento, editarEvento } from "@/lib/admin/acciones";
import type { EventoAdmin } from "@/lib/services/operaciones";

/**
 * Alta y edición de un evento.
 *
 * Las fechas se escriben con `datetime-local`, que NO lleva zona horaria: lo
 * que teclea la persona es hora de pared. El servidor la interpreta siempre en
 * hora de Puerto Rico (`validation/operaciones.ts`), no en la del navegador.
 */

/** ISO → «2026-08-14T18:00» en hora de Puerto Rico, que es lo que espera el campo. */
function paraCampo(iso: string | null): string {
  if (!iso) return "";
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Puerto_Rico",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(iso));

  const v = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? "";
  // `en-CA` da la hora 24 como «24» a medianoche; se normaliza a «00».
  const hora = v("hour") === "24" ? "00" : v("hour");
  return `${v("year")}-${v("month")}-${v("day")}T${hora}:${v("minute")}`;
}

export function FormularioEvento({
  evento,
  onCerrar,
}: {
  /** Sin evento, es un alta. */
  evento?: EventoAdmin;
  onCerrar: () => void;
}) {
  const { ejecutar, pendiente, error, campos } = useAccion();
  const sinReservas =
    evento && evento.confirmadas + evento.asistieron + evento.ausentes + evento.canceladas === 0;

  return (
    <Cajon titulo={evento ? evento.titulo : "Nuevo evento"} onCerrar={onCerrar}>
      <Formulario
        className="flex flex-1 flex-col"
        onEnviar={(fd) => {
          const texto = (campo: string) => String(fd.get(campo) ?? "");
          const comun = {
            titulo: texto("titulo"),
            descripcion: texto("descripcion"),
            iniciaAt: texto("iniciaAt"),
            terminaAt: texto("terminaAt"),
            lugar: texto("lugar"),
            aforo: texto("aforo"),
            reason: evento ? "Se editan los datos del evento" : "Evento nuevo",
          };
          ejecutar(
            () =>
              evento
                ? editarEvento({ ...comun, eventoId: evento.id })
                : crearEvento({ ...comun, publicado: fd.get("publicado") === "on" }),
            onCerrar
          );
        }}
      >
        <CuerpoCajon>
          <Field
            label="Nombre del evento"
            name="titulo"
            required
            defaultValue={evento?.titulo}
            placeholder="Taller de matcha"
            error={campos.titulo?.[0]}
            ayuda={evento ? "Quien ya compartió el enlace seguirá llegando, aunque lo cambies." : undefined}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Empieza"
              name="iniciaAt"
              type="datetime-local"
              required
              defaultValue={paraCampo(evento?.iniciaAt ?? null)}
              error={campos.iniciaAt?.[0]}
            />
            <Field
              label="Termina (opcional)"
              name="terminaAt"
              type="datetime-local"
              defaultValue={paraCampo(evento?.terminaAt ?? null)}
              error={campos.terminaAt?.[0]}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Lugar"
              name="lugar"
              defaultValue={evento?.lugar ?? "SIEMBRA Condado"}
              error={campos.lugar?.[0]}
            />
            <Field
              label="¿Cuántas personas caben?"
              name="aforo"
              inputMode="numeric"
              defaultValue={evento?.aforo != null ? String(evento.aforo) : ""}
              placeholder="Sin límite"
              error={campos.aforo?.[0]}
              ayuda="Vacío es sin límite."
            />
          </div>
          <Textarea
            label="Descripción (opcional)"
            name="descripcion"
            rows={5}
            defaultValue={evento?.descripcion ?? ""}
            placeholder="Qué se hace, qué hay que traer y si tiene costo."
            error={campos.descripcion?.[0]}
          />
          {!evento && <Checkbox name="publicado" label="Publicarlo ya en la web" />}

          {evento && (
            <div className="border-t border-border pt-4">
              {sinReservas ? (
                <BotonConfirmar
                  pregunta="Se borra para siempre."
                  confirmar="Sí, borrar"
                  cargando={pendiente}
                  onConfirmar={() =>
                    ejecutar(
                      () => borrarEvento({ eventoId: evento.id, reason: "Se borra, no tenía reservas" }),
                      onCerrar
                    )
                  }
                >
                  <PapeleraIcon size={18} />
                  Borrar evento
                </BotonConfirmar>
              ) : (
                <p className="text-text-muted">
                  Ya se apuntó gente, así que no se puede borrar. Puedes ocultarlo de la web.
                </p>
              )}
            </div>
          )}
        </CuerpoCajon>
        <PieCajon error={error}>
          <Button type="submit" cargando={pendiente}>
            {evento ? "Guardar cambios" : "Crear evento"}
          </Button>
          <Button type="button" variant="terciario" onClick={onCerrar}>
            Cancelar
          </Button>
        </PieCajon>
      </Formulario>
    </Cajon>
  );
}
