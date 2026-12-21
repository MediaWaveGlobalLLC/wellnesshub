import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { MarcoPanel } from "@/components/admin/marco/MarcoPanel";
import { Alert } from "@/components/ui/Surface";
import { exigirAdmin } from "@/lib/services/admin-service";
import { listarCanjesPendientes } from "@/lib/services/lealtad-admin";
import { listarColaPedidos } from "@/lib/services/operaciones";
import { servicioDisponible } from "@/lib/supabase/admin";

/**
 * Marco del panel administrativo.
 *
 * La autorización se comprueba AQUÍ, en el layout, así que cubre todas las
 * páginas hijas: ninguna puede olvidarse de verificar. Y cada página vuelve a
 * llamar a `exigirAdmin()` antes de leer datos, porque un layout no protege un
 * Server Action ni una petición directa a la ruta.
 *
 * `docs/06`: el rol se comprueba server-side contra `admin_users`, una tabla
 * que ningún rol de cliente puede leer.
 */
export const dynamic = "force-dynamic";

/** Un contador que falla no puede llevarse por delante el panel entero. */
async function contar(lista: Promise<unknown[]>): Promise<number> {
  try {
    return (await lista).length;
  } catch (e) {
    console.error("[panel] no se pudo contar lo pendiente:", e);
    return 0;
  }
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // Sin service_role no hay panel posible: se dice por qué en vez de fallar raro.
  if (!servicioDisponible()) {
    return (
      <div className="min-h-screen bg-leche px-5 pt-24">
        <div className="mx-auto max-w-2xl">
          <Alert tono="error" titulo="Panel no disponible">
            <p>
              Falta <code>SUPABASE_SERVICE_ROLE_KEY</code>. El panel la necesita para consultar
              cuentas ajenas. Ver <code>docs/13_ENVIRONMENT.md</code>.
            </p>
          </Alert>
        </div>
      </div>
    );
  }

  const actor = await exigirAdmin();
  // Quien no es administrador no debería ni saber que esto existe.
  if (!actor) redirect("/");

  const [pedidos, canjes] = await Promise.all([
    contar(listarColaPedidos()),
    contar(listarCanjesPendientes()),
  ]);

  return (
    <MarcoPanel rol={actor.rol} email={actor.email} contadores={{ pedidos, canjes }}>
      {children}
    </MarcoPanel>
  );
}
