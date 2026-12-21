import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RefrescoSolo } from "@/components/admin/marco/RefrescoSolo";
import { ColaPedidos } from "@/components/admin/pedidos/ColaPedidos";
import { Ayuda, Cabecera } from "@/components/admin/ui/Cabecera";
import { actorPuede, exigirAdmin } from "@/lib/services/admin-service";
import { listarColaPedidos } from "@/lib/services/operaciones";

export const metadata: Metadata = {
  title: "Pedidos · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * /admin/pedidos — la cola de la barra.
 *
 * Solo lo pagado y sin entregar, lo más viejo primero: es el orden en el que la
 * gente pidió. Lo que ya se entregó vive en el historial de cada persona, no
 * aquí; esta pantalla es para trabajar, no para consultar.
 */
export default async function PedidosPage() {
  const actor = await exigirAdmin();
  if (!actor) notFound();
  if (!actorPuede(actor, "despachar_pedidos")) notFound();

  const pedidos = await listarColaPedidos();

  return (
    <>
      <RefrescoSolo />
      <Cabecera titulo="Pedidos" descripcion="El más antiguo va primero. Esta pantalla se actualiza sola." />
      <ColaPedidos pedidos={pedidos} />
      <Ayuda titulo="Cómo funciona la cola">
        <p>
          Aquí solo entra lo que ya está <strong>cobrado</strong>. Si alguien dejó un pedido a medias
          o su pago no se confirmó, no aparece.
        </p>
        <p>
          Los pedidos solo avanzan. Si algo salió mal después de entregar, se arregla devolviendo
          saldo o puntos desde la ficha del cliente.
        </p>
      </Ayuda>
    </>
  );
}
