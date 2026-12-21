import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PanelLealtad } from "@/components/admin/lealtad/PanelLealtad";
import { Cabecera } from "@/components/admin/ui/Cabecera";
import { actorPuede, exigirAdmin } from "@/lib/services/admin-service";
import { listarNiveles, listarReglas } from "@/lib/services/lealtad-admin";

export const metadata: Metadata = {
  title: "Puntos y niveles · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** /admin/lealtad — cuánto vale cada cosa y qué hace falta para cada nivel. */
export default async function LealtadPage() {
  const actor = await exigirAdmin();
  if (!actor) notFound();
  if (!actorPuede(actor, "ver_lealtad")) notFound();

  const puedeConfigurar = actorPuede(actor, "configurar_lealtad");
  const [reglas, niveles] = await Promise.all([listarReglas(), listarNiveles()]);

  return (
    <>
      <Cabecera
        titulo="Puntos y niveles"
        descripcion={
          puedeConfigurar
            ? "Cuántos puntos da cada cosa y cuántos hacen falta para subir de nivel."
            : "Cuántos puntos da cada cosa. Los cambios los hace la dueña."
        }
      />
      <PanelLealtad reglas={reglas} niveles={niveles} puedeConfigurar={puedeConfigurar} />
    </>
  );
}
