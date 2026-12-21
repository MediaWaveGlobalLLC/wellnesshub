import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RefrescoSolo } from "@/components/admin/marco/RefrescoSolo";
import { PanelRecompensas } from "@/components/admin/recompensas/PanelRecompensas";
import { FOTOS_DE_MARCA } from "@/lib/admin/fotos";
import { actorPuede, exigirAdmin } from "@/lib/services/admin-service";
import { listarCanjesPendientes, listarRecompensasAdmin } from "@/lib/services/lealtad-admin";

export const metadata: Metadata = {
  title: "Recompensas · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** /admin/recompensas — lo que se puede pedir con puntos, y lo que falta por dar. */
export default async function RecompensasPage() {
  const actor = await exigirAdmin();
  if (!actor) notFound();
  if (!actorPuede(actor, "ver_recompensas")) notFound();

  const [recompensas, pendientes] = await Promise.all([
    listarRecompensasAdmin(),
    listarCanjesPendientes(),
  ]);

  return (
    <>
      <RefrescoSolo segundos={30} />
      <PanelRecompensas
        recompensas={recompensas}
        pendientes={pendientes}
        fotos={FOTOS_DE_MARCA}
        puedeConfigurar={actorPuede(actor, "configurar_recompensas")}
        puedeEntregar={actorPuede(actor, "entregar_recompensa")}
      />
    </>
  );
}
