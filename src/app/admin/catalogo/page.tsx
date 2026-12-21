import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CartaPanel } from "@/components/admin/catalogo/CartaPanel";
import { FOTOS_DE_MARCA } from "@/lib/admin/fotos";
import { obtenerCatalogoAdmin } from "@/lib/catalogo/service";
import { actorPuede, exigirAdmin } from "@/lib/services/admin-service";

export const metadata: Metadata = {
  title: "Carta · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * /admin/catalogo — la carta, editable.
 *
 * El mostrador entra aquí: marcar agotado es lo único que puede escribir un
 * empleado, y es justamente la tarea del día a día.
 */
export default async function CatalogoPage() {
  const actor = await exigirAdmin();
  if (!actor) redirect("/");

  return (
    <CartaPanel
      categorias={await obtenerCatalogoAdmin()}
      puedeEditar={actorPuede(actor, "editar_catalogo")}
      fotos={FOTOS_DE_MARCA}
    />
  );
}
