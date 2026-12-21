import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Cabecera } from "@/components/admin/ui/Cabecera";
import { Select } from "@/components/admin/ui/Campos";
import { Paginacion } from "@/components/admin/ui/Paginacion";
import { EmptyState } from "@/components/states";
import { Button } from "@/components/ui/Button";
import { FlechaIcon } from "@/components/icons";
import { fechaCompleta } from "@/lib/admin/formato";
import { ACCION, cambios } from "@/lib/admin/historial";
import { listarAuditoria } from "@/lib/services/admin-consultas";
import { exigirDuena } from "@/lib/services/admin-service";

export const metadata: Metadata = {
  title: "Historial · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** /admin/auditoria — quién hizo qué y cuándo (`docs/00`). Solo la dueña. */
export default async function AuditoriaPage({
  searchParams,
}: {
  searchParams: Promise<{ pagina?: string; accion?: string }>;
}) {
  // `notFound()` y no `redirect("/")`: un empleado no debería descubrir que esta
  // sección existe. Un 403 confirma que hay algo detrás; un 404, no.
  if (!(await exigirDuena())) notFound();

  const { pagina, accion } = await searchParams;
  const numeroPagina = Number.parseInt(pagina ?? "1", 10) || 1;
  const filtro = accion && accion in ACCION ? accion : undefined;
  const { entradas, total, porPagina } = await listarAuditoria(numeroPagina, 50, filtro);

  return (
    <>
      <Cabecera
        titulo="Historial"
        descripcion="Todo lo que se hace en el panel queda aquí, con quién lo hizo. No se puede borrar."
      />

      <form method="get" className="flex max-w-xl items-end gap-3">
        <Select label="Ver solo" name="accion" defaultValue={filtro ?? ""} key={filtro ?? "todo"}>
          <option value="">Todo</option>
          {Object.entries(ACCION).map(([clave, nombre]) => (
            <option key={clave} value={clave}>
              {nombre}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="secundario" className="min-h-[var(--control-height)]">
          Filtrar
        </Button>
      </form>

      {entradas.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            titulo={filtro ? "Nada de ese tipo" : "Todavía no hay nada"}
            descripcion={filtro ? "Prueba con otro filtro." : "Aquí aparecerá cada cambio que se haga."}
          />
        </div>
      ) : (
        <>
          <ul className="mt-6 border-t-2 border-espresso">
            {entradas.map((en) => {
              const lista = cambios(en.antes, en.despues);
              return (
                <li key={en.id} className="grid gap-x-8 gap-y-1.5 border-b border-border py-4 md:grid-cols-[12rem_1fr]">
                  <p className="text-text-muted">{fechaCompleta(en.fecha)}</p>
                  <div className="min-w-0">
                    <p className="text-lg font-semibold leading-tight">{ACCION[en.accion] ?? en.accion}</p>
                    <p className="mt-0.5 text-text-muted">
                      {en.actor?.nombre ?? "Automático"}
                      {en.objetivo && en.objetivo.id !== en.actor?.id && (
                        <>
                          {" "}
                          · cuenta de{" "}
                          <Link
                            href={`/admin/usuarios/${en.objetivo.id}`}
                            className="font-semibold text-primary-hover underline underline-offset-4"
                          >
                            {en.objetivo.nombre}
                          </Link>
                        </>
                      )}
                    </p>
                    {en.motivo && <p className="mt-1.5">{en.motivo}</p>}
                    {lista.length > 0 && (
                      <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
                        {lista.map((c, i) => (
                          <li key={i} className="flex flex-wrap items-center gap-1.5">
                            <span className="text-text-muted">{c.campo}:</span>
                            {c.antes !== undefined && (
                              <span className={c.despues !== undefined ? "text-text-muted line-through" : ""}>{c.antes}</span>
                            )}
                            {c.antes !== undefined && c.despues !== undefined && <FlechaIcon size={14} />}
                            {c.despues !== undefined && <strong>{c.despues}</strong>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <Paginacion
            pagina={numeroPagina}
            porPagina={porPagina}
            total={total}
            base="/admin/auditoria"
            parametros={{ accion: filtro }}
          />
        </>
      )}
    </>
  );
}
