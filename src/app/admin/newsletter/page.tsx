import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Ayuda, Buscador, Cabecera } from "@/components/admin/ui/Cabecera";
import { Paginacion } from "@/components/admin/ui/Paginacion";
import { Celda, Fila, Tabla } from "@/components/admin/ui/Tabla";
import { EmptyState } from "@/components/states";
import { Badge } from "@/components/ui/Surface";
import { DescargaIcon } from "@/components/icons";
import { fechaCompleta } from "@/lib/admin/formato";
import { actorPuede, exigirDuena } from "@/lib/services/admin-service";
import { listarNewsletter } from "@/lib/services/operaciones";

export const metadata: Metadata = {
  title: "Lista de correo · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const POR_PAGINA = 50;

/** /admin/newsletter — quién quiere recibir novedades. */
export default async function NewsletterPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; pagina?: string }>;
}) {
  const actor = await exigirDuena();
  if (!actor) notFound();
  if (!actorPuede(actor, "ver_newsletter")) notFound();

  const { q, pagina } = await searchParams;
  const consulta = (q ?? "").trim();
  const n = Number(pagina ?? 1);
  const paginaActual = Number.isFinite(n) && n > 0 ? Math.trunc(n) : 1;
  const { suscriptores, total } = await listarNewsletter(consulta, paginaActual, POR_PAGINA);

  return (
    <>
      <Cabecera titulo="Lista de correo" descripcion="Personas que pidieron recibir novedades desde la web.">
        {/* Un enlace normal a una ruta que responde como descarga: la lista entera
            no pasa por esta página. */}
        <a
          href={consulta ? `/api/admin/newsletter?q=${encodeURIComponent(consulta)}` : "/api/admin/newsletter"}
          className="btn-pill inline-flex min-h-12 items-center gap-2.5 bg-terracota px-6 font-semibold text-surface transition-colors hover:bg-primary-hover"
        >
          <DescargaIcon size={20} />
          Descargar para Excel
        </a>
      </Cabecera>

      <Buscador accion="/admin/newsletter" etiqueta="Buscar un correo" placeholder="Buscar un correo" valor={consulta} />
      <p className="mt-4 text-text-muted">
        {total} {total === 1 ? "correo" : "correos"}
        {consulta && ` para «${consulta}»`}
      </p>

      {suscriptores.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            titulo={consulta ? "No encontramos ese correo" : "Todavía no se ha apuntado nadie"}
            descripcion={consulta ? "Prueba con una parte del correo." : "Los correos llegan desde la portada y la página de Comunidad."}
          />
        </div>
      ) : (
        <div className="mt-6">
          <Tabla
            descripcion="Personas suscritas a las novedades"
            columnas={[
              { clave: "email", titulo: "Correo" },
              { clave: "alta", titulo: "Se apuntó", secundaria: true },
              { clave: "estado", titulo: "Estado", numerica: true },
            ]}
          >
            {suscriptores.map((s) => (
              <Fila key={s.email}>
                <Celda principal>{s.email}</Celda>
                <Celda secundaria>{fechaCompleta(s.altaAt)}</Celda>
                <Celda numerica>
                  {s.bajaAt ? <Badge tono="peligro">Se dio de baja</Badge> : <Badge tono="exito">Suscrito</Badge>}
                </Celda>
              </Fila>
            ))}
          </Tabla>
          <Paginacion
            pagina={paginaActual}
            porPagina={POR_PAGINA}
            total={total}
            base="/admin/newsletter"
            parametros={consulta ? { q: consulta } : {}}
          />
        </div>
      )}

      <Ayuda titulo="Cómo se pueden usar estos correos">
        <p>
          Solo para enviar novedades de Siembra. No se pueden pasar a nadie más, y quien se da de baja
          tiene que dejar de recibirlas. El archivo que descargues queda bajo tu cuidado.
        </p>
      </Ayuda>
    </>
  );
}
