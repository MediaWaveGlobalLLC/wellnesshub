"use client";

import { useState } from "react";

import { useAccion } from "@/components/admin/marco/Avisos";
import { Ayuda, Bloque } from "@/components/admin/ui/Cabecera";
import { Cajon, CuerpoCajon, PieCajon } from "@/components/admin/ui/Cajon";
import { Formulario, Motivo } from "@/components/admin/ui/Formulario";
import { Badge } from "@/components/ui/Surface";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field } from "@/components/ui/Field";
import { editarNivel, editarRegla } from "@/lib/admin/acciones";
import type { NivelLealtad, ReglaLealtad } from "@/lib/lealtad/tipos";
import { formatearPuntos } from "@/lib/loyalty";

const MOTIVOS = ["Ajuste del programa", "Promoción", "Corregir un error"];

/** Las tres maneras de aplicarse, dichas como lo que son para quien trabaja aquí. */
const GRUPOS = [
  {
    aplicacion: "automatica",
    titulo: "Se dan solos",
    explica: "La web los suma sin que nadie haga nada.",
  },
  {
    aplicacion: "manual",
    titulo: "Los das tú",
    explica: "Desde la ficha del cliente, con un toque.",
  },
  {
    aplicacion: "bloqueada",
    titulo: "Todavía no funcionan",
    explica:
      "Falta algo que las ponga en marcha: conectar la caja del local, pedir la fecha de cumpleaños o crear el sistema de referidos.",
  },
] as const;

export function PanelLealtad({
  reglas,
  niveles,
  puedeConfigurar,
}: {
  reglas: ReglaLealtad[];
  niveles: NivelLealtad[];
  puedeConfigurar: boolean;
}) {
  const [regla, setRegla] = useState<ReglaLealtad | null>(null);
  const [nivel, setNivel] = useState<NivelLealtad | null>(null);

  return (
    <>
      {GRUPOS.map((g) => {
        const suyas = reglas.filter((r) => r.aplicacion === g.aplicacion);
        if (suyas.length === 0) return null;
        return (
          <Bloque key={g.aplicacion} titulo={g.titulo} descripcion={g.explica}>
            <ul className="mt-3 border-t border-border">
              {suyas.map((r) => (
                <li key={r.clave} className="flex items-center gap-4 border-b border-border py-4 sm:gap-6">
                  <p className="w-[4.4rem] shrink-0 font-display text-3xl sm:w-20 tabular-nums">+{formatearPuntos(r.puntos)}</p>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2.5 text-lg font-semibold leading-tight">
                      {r.etiqueta}
                      {!r.activa && <Badge tono="peligro">Apagada</Badge>}
                    </p>
                    <p className="mt-0.5 text-text-muted">
                      {r.vecesAplicada === 0
                        ? "Todavía no se ha dado"
                        : `Se ha dado ${formatearPuntos(r.vecesAplicada)} ${r.vecesAplicada === 1 ? "vez" : "veces"}`}
                    </p>
                  </div>
                  {puedeConfigurar && (
                    <Button type="button" size="md" variant="secundario" className="min-h-11" onClick={() => setRegla(r)} aria-label={`Editar ${r.etiqueta}`}>
                      Editar
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </Bloque>
        );
      })}

      <Bloque titulo="Niveles">
        <ul>
          {niveles.map((n) => (
            <li key={n.clave} className="flex items-center gap-4 border-b border-border py-4 sm:gap-6">
              <div className="min-w-0 flex-1">
                <p className="font-display text-2xl leading-tight">{n.etiqueta}</p>
                <p className="mt-0.5 text-text-muted">
                  Desde {formatearPuntos(n.minimo)} puntos · {formatearPuntos(n.miembros)}{" "}
                  {n.miembros === 1 ? "cliente" : "clientes"}
                </p>
              </div>
              {puedeConfigurar && (
                <Button type="button" size="md" variant="secundario" className="min-h-11" onClick={() => setNivel(n)} aria-label={`Editar el nivel ${n.etiqueta}`}>
                  Editar
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Bloque>

      <Ayuda titulo="Qué pasa al cambiar un nivel">
        <p>
          El nivel de cada persona se calcula con sus puntos. Si cambias el mínimo, todo el mundo se
          recoloca al momento. Los puntos de nadie cambian.
        </p>
      </Ayuda>

      {regla && <CajonRegla key={regla.clave} regla={regla} onCerrar={() => setRegla(null)} />}
      {nivel && <CajonNivel key={nivel.clave} nivel={nivel} onCerrar={() => setNivel(null)} />}
    </>
  );
}

function CajonRegla({ regla: r, onCerrar }: { regla: ReglaLealtad; onCerrar: () => void }) {
  const { ejecutar, pendiente, error, campos } = useAccion();

  return (
    <Cajon titulo={r.etiqueta} descripcion={r.nota} onCerrar={onCerrar}>
      <Formulario
        className="flex flex-1 flex-col"
        onEnviar={(fd) =>
          ejecutar(
            () =>
              editarRegla({
                clave: r.clave,
                puntos: String(fd.get("puntos") ?? ""),
                etiqueta: String(fd.get("etiqueta") ?? ""),
                activa: fd.get("activa") === "on",
                reason: String(fd.get("motivo") ?? ""),
              }),
            onCerrar
          )
        }
      >
        <CuerpoCajon>
          <Field label="¿Cuántos puntos da?" name="puntos" inputMode="numeric" required defaultValue={String(r.puntos)} error={campos.puntos?.[0]} />
          <Field label="Nombre" name="etiqueta" required defaultValue={r.etiqueta} error={campos.etiqueta?.[0]} />
          <Checkbox name="activa" label="Encendida" defaultChecked={r.activa} />
          <Motivo opciones={MOTIVOS} inicial={MOTIVOS[0]} error={campos.reason?.[0]} />
        </CuerpoCajon>
        <Pie error={error} pendiente={pendiente} onCerrar={onCerrar} />
      </Formulario>
    </Cajon>
  );
}

function CajonNivel({ nivel: n, onCerrar }: { nivel: NivelLealtad; onCerrar: () => void }) {
  const { ejecutar, pendiente, error, campos } = useAccion();

  return (
    <Cajon titulo={`Nivel ${n.etiqueta}`} onCerrar={onCerrar}>
      <Formulario
        className="flex flex-1 flex-col"
        onEnviar={(fd) =>
          ejecutar(
            () =>
              editarNivel({
                clave: n.clave,
                etiqueta: String(fd.get("etiqueta") ?? ""),
                minimo: String(fd.get("minimo") ?? ""),
                descripcion: String(fd.get("descripcion") ?? ""),
                reason: String(fd.get("motivo") ?? ""),
              }),
            onCerrar
          )
        }
      >
        <CuerpoCajon>
          <Field label="Nombre" name="etiqueta" required defaultValue={n.etiqueta} error={campos.etiqueta?.[0]} />
          <Field
            label="¿Desde cuántos puntos?"
            name="minimo"
            inputMode="numeric"
            required
            defaultValue={String(n.minimo)}
            error={campos.minimo?.[0]}
            ayuda={n.orden === 1 ? "El primer nivel siempre empieza en 0." : "Tiene que ser más que el nivel anterior."}
          />
          <Field
            label="Descripción (opcional)"
            name="descripcion"
            defaultValue={n.descripcion ?? ""}
            error={campos.descripcion?.[0]}
            ayuda="El cliente la ve en su perfil."
          />
          <Motivo opciones={MOTIVOS} inicial={MOTIVOS[0]} error={campos.reason?.[0]} />
        </CuerpoCajon>
        <Pie error={error} pendiente={pendiente} onCerrar={onCerrar} />
      </Formulario>
    </Cajon>
  );
}

function Pie({ error, pendiente, onCerrar }: { error: string | null; pendiente: boolean; onCerrar: () => void }) {
  return (
    <PieCajon error={error}>
      <Button type="submit" cargando={pendiente}>
        Guardar cambios
      </Button>
      <Button type="button" variant="terciario" onClick={onCerrar}>
        Cancelar
      </Button>
    </PieCajon>
  );
}
