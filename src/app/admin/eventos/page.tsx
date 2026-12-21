import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PanelEventos } from "@/components/admin/eventos/PanelEventos";
import { actorPuede, exigirAdmin } from "@/lib/services/admin-service";
import { listarEventos } from "@/lib/services/operaciones";

export const metadata: Metadata = {
  title: "Eventos · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** /admin/eventos — la agenda. El mostrador entra para pasar lista. */
export default async function EventosPage() {
  const actor = await exigirAdmin();
  if (!actor) notFound();
  if (!actorPuede(actor, "ver_eventos")) notFound();

  // El reparto entre próximos y pasados viene decidido del servicio: mirar el
  // reloj durante un render es impuro y el corte bailaría.
  const { proximos, pasados } = await listarEventos();

  return (
    <PanelEventos
      proximos={proximos}
      pasados={pasados}
      puedeGestionar={actorPuede(actor, "gestionar_eventos")}
    />
  );
}
