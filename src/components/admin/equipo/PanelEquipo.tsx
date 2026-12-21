"use client";

import { useState } from "react";

import { useAccion } from "@/components/admin/marco/Avisos";
import { Ayuda, Cabecera } from "@/components/admin/ui/Cabecera";
import { Cajon, CuerpoCajon, PieCajon } from "@/components/admin/ui/Cajon";
import { Formulario, Motivo, Opciones } from "@/components/admin/ui/Formulario";
import { Badge } from "@/components/ui/Surface";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { MasIcon } from "@/components/icons";
import { concederAdmin, revocarAdmin } from "@/lib/admin/acciones";
import type { Administradora } from "@/lib/services/operaciones";
import { ETIQUETA_ROL } from "@/lib/services/permisos";

/** Quién puede entrar al panel. */
export function PanelEquipo({
  admins,
  actorId,
}: {
  admins: Administradora[];
  /** Para no ofrecerse a una misma el botón de quitarse el acceso. */
  actorId: string;
}) {
  const [anadiendo, setAnadiendo] = useState(false);
  const [quitando, setQuitando] = useState<Administradora | null>(null);

  return (
    <>
      <Cabecera titulo="Equipo" descripcion="Las personas que pueden entrar a este panel.">
        <Button type="button" onClick={() => setAnadiendo(true)}>
          <MasIcon size={18} />
          Dar acceso
        </Button>
      </Cabecera>

      <ul className="border-t-2 border-espresso">
        {admins.map((a) => (
          <li key={a.userId} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-border py-4">
            <div className="min-w-0 flex-1 basis-56">
              <p className="flex flex-wrap items-center gap-2.5 text-lg font-semibold leading-tight">
                {a.nombre}
                <Badge tono={a.rol === "duena" ? "exito" : "neutro"}>{ETIQUETA_ROL[a.rol]}</Badge>
              </p>
              <p className="mt-0.5 break-words text-text-muted">{[a.email, a.nota].filter(Boolean).join(" · ")}</p>
            </div>
            {a.userId === actorId ? (
              <span className="text-text-muted">Eres tú</span>
            ) : (
              <button
                type="button"
                onClick={() => setQuitando(a)}
                className="min-h-11 font-semibold text-danger underline-offset-4 hover:underline"
              >
                Quitar acceso
              </button>
            )}
          </li>
        ))}
      </ul>

      <Ayuda titulo="Qué puede hacer cada rol">
        <p>
          <strong>Dueña:</strong> todo lo que ves en este panel.
        </p>
        <p>
          <strong>Empleado:</strong> atender pedidos, entregar recompensas, marcar agotados, buscar a un
          cliente para decirle su saldo, darle puntos de una regla y pasar lista. No ve el dinero del
          negocio ni los movimientos de nadie.
        </p>
        <p>Siempre tiene que quedar al menos una dueña.</p>
      </Ayuda>

      {anadiendo && <CajonAcceso onCerrar={() => setAnadiendo(false)} />}
      {quitando && <CajonQuitar key={quitando.userId} persona={quitando} onCerrar={() => setQuitando(null)} />}
    </>
  );
}

function CajonAcceso({ onCerrar }: { onCerrar: () => void }) {
  const { ejecutar, pendiente, error, campos } = useAccion();

  return (
    <Cajon titulo="Dar acceso" descripcion="La persona tiene que tener ya una cuenta en la web." onCerrar={onCerrar}>
      <Formulario
        className="flex flex-1 flex-col"
        onEnviar={(fd) =>
          ejecutar(
            () =>
              concederAdmin({
                email: String(fd.get("email") ?? ""),
                rol: String(fd.get("rol") ?? "empleado"),
                nota: String(fd.get("nota") ?? ""),
              }),
            onCerrar
          )
        }
      >
        <CuerpoCajon>
          <Field label="Correo de su cuenta" name="email" type="email" required error={campos.email?.[0]} />
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">¿Qué puede hacer?</legend>
            <Opciones
              nombre="rol"
              inicial="empleado"
              opciones={[
                { valor: "empleado", texto: "Empleado: atender el local" },
                { valor: "duena", texto: "Dueña: todo" },
              ]}
            />
          </fieldset>
          <Field label="Nota (opcional)" name="nota" placeholder="Barista de tarde" error={campos.nota?.[0]} />
        </CuerpoCajon>
        <PieCajon error={error}>
          <Button type="submit" cargando={pendiente}>
            Dar acceso
          </Button>
          <Button type="button" variant="terciario" onClick={onCerrar}>
            Cancelar
          </Button>
        </PieCajon>
      </Formulario>
    </Cajon>
  );
}

function CajonQuitar({ persona, onCerrar }: { persona: Administradora; onCerrar: () => void }) {
  const { ejecutar, pendiente, error } = useAccion();

  return (
    <Cajon titulo={`Quitar acceso a ${persona.nombre}`} onCerrar={onCerrar}>
      <Formulario
        className="flex flex-1 flex-col"
        onEnviar={(fd) =>
          ejecutar(() => revocarAdmin({ userId: persona.userId, reason: String(fd.get("motivo") ?? "") }), onCerrar)
        }
      >
        <CuerpoCajon>
          <p className="text-lg">Dejará de entrar al panel. Su cuenta de cliente sigue igual.</p>
          <Motivo opciones={["Ya no trabaja aquí", "Cambió de puesto", "Se le dio por error"]} />
        </CuerpoCajon>
        <PieCajon error={error}>
          <Button type="submit" cargando={pendiente}>
            Quitar acceso
          </Button>
          <Button type="button" variant="terciario" onClick={onCerrar}>
            Cancelar
          </Button>
        </PieCajon>
      </Formulario>
    </Cajon>
  );
}
