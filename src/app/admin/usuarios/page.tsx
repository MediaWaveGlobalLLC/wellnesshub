import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Buscador, Cabecera } from "@/components/admin/ui/Cabecera";
import { Paginacion } from "@/components/admin/ui/Paginacion";
import { EmptyState } from "@/components/states";
import { ChevronIcon } from "@/components/icons";
import { nombreNivel } from "@/lib/admin/formato";
import { formatearDolares, formatearPuntos } from "@/lib/loyalty";
import { buscarUsuarios } from "@/lib/services/admin-consultas";
import { exigirAdmin } from "@/lib/services/admin-service";
import { formatearTelefono } from "@/lib/telefono";

export const metadata: Metadata = {
  title: "Clientes · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** /admin/usuarios — búsqueda por nombre, correo, teléfono o member ID (`docs/00`). */
export default async function UsuariosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; pagina?: string }>;
}) {
  if (!(await exigirAdmin())) redirect("/");

  const { q, pagina } = await searchParams;
  const consulta = (q ?? "").trim();
  // Una página que no es número cae a la primera, en vez de propagar un NaN
  // hasta el OFFSET de la consulta.
  const numeroPagina = Number.parseInt(pagina ?? "1", 10) || 1;
  const { usuarios, total, porPagina } = await buscarUsuarios(consulta, numeroPagina);

  return (
    <>
      <Cabecera titulo="Clientes" descripcion="Busca a la persona y toca su nombre para ver su saldo o darle puntos." />

      <Buscador
        accion="/admin/usuarios"
        etiqueta="Buscar por nombre, correo, teléfono o número de socio"
        placeholder="Nombre, correo o teléfono"
        valor={consulta}
      />

      <p className="mt-4 flex flex-wrap gap-x-4 text-text-muted">
        {consulta ? `${total} ${total === 1 ? "resultado" : "resultados"} para «${consulta}»` : `${total} ${total === 1 ? "cuenta" : "cuentas"}, primero las más nuevas`}
        {consulta && (
          <Link href="/admin/usuarios" className="font-semibold text-primary-hover underline underline-offset-4">
            Ver a todos
          </Link>
        )}
      </p>

      {usuarios.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            titulo="No encontramos a nadie"
            descripcion="Prueba con el correo completo, el teléfono o el número de socio."
          />
        </div>
      ) : (
        <>
          <ul className="mt-5 overflow-hidden rounded-md bg-surface shadow-card">
            {usuarios.map((u) => (
              <li key={u.id} className="border-b border-border last:border-0">
                <Link
                  href={`/admin/usuarios/${u.id}`}
                  className="grid grid-cols-[1fr_auto_auto] items-center gap-x-5 px-5 py-4 transition-colors hover:bg-surface-muted md:grid-cols-[1.3fr_1.3fr_7rem_8rem_auto]"
                >
                  <span className="min-w-0">
                    <strong className="block truncate text-lg leading-tight">{u.nombre}</strong>
                    <span className="text-text-muted">{u.memberId}</span>
                  </span>
                  <span className="hidden min-w-0 text-text-muted md:block">
                    <span className="block truncate">{u.email ?? "Sin correo"}</span>
                    {u.telefono && formatearTelefono(u.telefono)}
                  </span>
                  <span className="hidden text-right md:block">
                    <strong className="block tabular-nums">{formatearPuntos(u.puntos)} pts</strong>
                    <span className="text-text-muted">{nombreNivel(u.nivel)}</span>
                  </span>
                  <span className="text-right">
                    <strong className="block tabular-nums">{formatearDolares(u.saldoCents)}</strong>
                    <span className="text-text-muted md:hidden">{formatearPuntos(u.puntos)} pts</span>
                    <span className="hidden text-text-muted md:inline">saldo</span>
                  </span>
                  <ChevronIcon size={20} className="-rotate-90 text-text-muted" />
                </Link>
              </li>
            ))}
          </ul>
          <Paginacion
            pagina={numeroPagina}
            porPagina={porPagina}
            total={total}
            base="/admin/usuarios"
            parametros={{ q: consulta || undefined }}
          />
        </>
      )}
    </>
  );
}
