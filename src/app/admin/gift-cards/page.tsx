import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FilaTarjeta } from "@/components/admin/giftcards/FilaTarjeta";
import { Ayuda, Buscador, Cabecera } from "@/components/admin/ui/Cabecera";
import { Paginacion } from "@/components/admin/ui/Paginacion";
import { EmptyState } from "@/components/states";
import { Alert } from "@/components/ui/Surface";
import { pepperConfigurado } from "@/lib/gift-cards/codigo";
import { actorPuede, exigirDuena } from "@/lib/services/admin-service";
import { listarPedidosGiftCard } from "@/lib/services/operaciones";

export const metadata: Metadata = {
  title: "Gift cards · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const POR_PAGINA = 25;

/** /admin/gift-cards — pedidos, estados y las operaciones reales. */
export default async function AdminGiftCardsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; pagina?: string }>;
}) {
  // Los pedidos llevan nombre y correo de quien recibe el regalo: es sección de
  // dueña, no de mostrador.
  const actor = await exigirDuena();
  if (!actor) notFound();

  const { q, pagina } = await searchParams;
  const consulta = (q ?? "").trim();
  const n = Number(pagina ?? 1);
  const paginaActual = Number.isFinite(n) && n > 0 ? Math.trunc(n) : 1;
  const { pedidos, total } = await listarPedidosGiftCard(consulta, paginaActual, POR_PAGINA);

  return (
    <>
      <Cabecera
        titulo="Gift cards"
        descripcion="Busca la tarjeta para darle un código nuevo, añadirle saldo o anularla."
      />

      {!pepperConfigurado() && (
        <div className="mb-5">
          <Alert tono="error" titulo="Ahora mismo no se pueden generar códigos">
            <p>
              Falta <code>GIFT_CARD_PEPPER</code> en el servidor. Avisa a quien lleva la web. Anular y
              reactivar sí funcionan.
            </p>
          </Alert>
        </div>
      )}

      <Buscador
        accion="/admin/gift-cards"
        etiqueta="Buscar por nombre o correo"
        placeholder="Nombre o correo"
        valor={consulta}
      />
      <p className="mt-4 text-text-muted">
        {total} {total === 1 ? "pedido" : "pedidos"}
        {consulta && ` para «${consulta}»`}
      </p>

      {pedidos.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            titulo={consulta ? "No encontramos ninguna" : "Todavía no se ha vendido ninguna"}
            descripcion={
              consulta ? "Prueba con el correo de quien la compró." : "Aparecerán aquí en cuanto alguien compre."
            }
          />
        </div>
      ) : (
        <>
          <ul className="mt-5 border-t-2 border-espresso">
            {pedidos.map((p) => (
              <FilaTarjeta key={p.pedidoId} tarjeta={p} puedeOperar={actorPuede(actor, "operar_gift_cards")} />
            ))}
          </ul>
          <Paginacion
            pagina={paginaActual}
            porPagina={POR_PAGINA}
            total={total}
            base="/admin/gift-cards"
            parametros={consulta ? { q: consulta } : {}}
          />
        </>
      )}

      <Ayuda titulo="Si alguien perdió su código">
        <p>
          El código completo no se puede volver a ver: por seguridad solo guardamos los últimos cuatro.
          Pulsa <strong>Código nuevo</strong>. El anterior deja de funcionar y el saldo se queda igual.
        </p>
        <p>
          Una tarjeta se gasta por partes: quien la recibe pasa a su cuenta lo que quiera y el resto
          sigue dentro. Añadir saldo desde aquí no cobra a nadie: lo pone la casa.
        </p>
      </Ayuda>
    </>
  );
}
