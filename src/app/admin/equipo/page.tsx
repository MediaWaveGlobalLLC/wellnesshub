import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PanelEquipo } from "@/components/admin/equipo/PanelEquipo";
import { actorPuede, exigirDuena } from "@/lib/services/admin-service";
import { listarAdmins } from "@/lib/services/operaciones";

export const metadata: Metadata = {
  title: "Equipo · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** /admin/equipo — quién entra al panel y con qué rol. */
export default async function EquipoPage() {
  const actor = await exigirDuena();
  if (!actor) notFound();
  if (!actorPuede(actor, "gestionar_admins")) notFound();

  return <PanelEquipo admins={await listarAdmins()} actorId={actor.id} />;
}
