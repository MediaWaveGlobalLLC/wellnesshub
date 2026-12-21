import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ListaAsistencia } from "@/components/admin/eventos/ListaAsistencia";
import { Cabecera } from "@/components/admin/ui/Cabecera";
import { diaYHora } from "@/lib/admin/formato";
import { actorPuede, exigirAdmin } from "@/lib/services/admin-service";
import { listarEventos, listarReservas } from "@/lib/services/operaciones";
import { usuarioIdSchema } from "@/lib/validation/admin";

export const metadata: Metadata = {
  title: "Pasar lista · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** /admin/eventos/[id] — quién viene y quién vino. */
export default async function ListaAsistenciaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await exigirAdmin();
  if (!actor) notFound();
  if (!actorPuede(actor, "ver_eventos")) notFound();

  const { id } = await params;

  // Se valida la forma antes de consultar: un id que no es UUID hace que
  // Postgres lance un 22P02 sin capturar, y la página muere con un error feo en
  // vez de con un 404.
  const parsed = usuarioIdSchema.safeParse(id);
  if (!parsed.success) notFound();

  const [{ todos }, reservas] = await Promise.all([listarEventos(), listarReservas(parsed.data)]);
  const evento = todos.find((e) => e.id === parsed.data);
  if (!evento) notFound();

  return (
    <>
      <Cabecera
        titulo={evento.titulo}
        descripcion={`${diaYHora(evento.iniciaAt)} · ${evento.lugar}`}
        volver={{ href: "/admin/eventos", texto: "Eventos" }}
      />
      <ListaAsistencia reservas={reservas} puedeMarcar={actorPuede(actor, "marcar_asistencia")} />
    </>
  );
}
