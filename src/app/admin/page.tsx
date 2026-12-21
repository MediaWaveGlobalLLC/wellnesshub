import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { InterruptorProducto } from "@/components/admin/catalogo/InterruptorProducto";
import { RefrescoSolo } from "@/components/admin/marco/RefrescoSolo";
import { Buscador, Cabecera } from "@/components/admin/ui/Cabecera";
import { Espera } from "@/components/admin/ui/Espera";
import { ButtonLink } from "@/components/ui/Button";
import { CheckIcon, FlechaIcon } from "@/components/icons";
import { diaLargo, diaYHora } from "@/lib/admin/formato";
import { obtenerCatalogoAdmin } from "@/lib/catalogo/service";
import { formatearDolares, formatearPuntos } from "@/lib/loyalty";
import { obtenerResumen } from "@/lib/services/admin-consultas";
import { actorPuede, exigirAdmin } from "@/lib/services/admin-service";
import { listarCanjesPendientes } from "@/lib/services/lealtad-admin";
import { listarColaPedidos, listarEventos } from "@/lib/services/operaciones";

export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** /admin — qué hay que atender ahora, y desde aquí mismo. */
export default async function AdminPage() {
  // El layout ya autorizó, pero se repite: una página no debe depender de que
  // alguien más la haya protegido.
  const actor = await exigirAdmin();
  if (!actor) redirect("/");

  // Cuánto factura el negocio no es información de mostrador: a un empleado ni
  // se le pide a la base.
  const verNegocio = actorPuede(actor, "ver_negocio");

  const [pedidos, canjes, categorias, eventos, r] = await Promise.all([
    listarColaPedidos(),
    listarCanjesPendientes(),
    obtenerCatalogoAdmin(),
    listarEventos(),
    verNegocio ? obtenerResumen() : null,
  ]);

  const agotados = categorias.flatMap((c) => c.productos).filter((p) => !p.archivado && !p.disponible);
  const evento = eventos.proximos.find((e) => e.publicado);
  const hoy = diaLargo(new Date());

  return (
    <>
      <RefrescoSolo segundos={45} />
      <Cabecera titulo="Hoy en Siembra" descripcion={hoy.charAt(0).toUpperCase() + hoy.slice(1)} />

      <Buscador
        accion="/admin/usuarios"
        etiqueta="Buscar un cliente"
        placeholder="Buscar un cliente"
      />

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* Pedidos: lo que de verdad no puede esperar. */}
        <section className="rounded-md bg-forest p-6 text-avena sm:p-8">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl">Pedidos por atender</h2>
            <p className="font-display text-[4.5rem] leading-[0.75] tabular-nums">{pedidos.length}</p>
          </div>
          {pedidos.length === 0 ? (
            <p className="mt-6 flex items-center gap-2 border-t border-avena/25 pt-5 text-lg">
              <CheckIcon size={22} />
              Todo entregado
            </p>
          ) : (
            <ul className="mt-6 border-t border-avena/25">
              {pedidos.slice(0, 4).map((p) => (
                <li key={p.id} className="flex items-baseline justify-between gap-4 border-b border-avena/25 py-3.5">
                  <span className="min-w-0">
                    <strong className="block truncate text-lg">{p.persona ?? p.email ?? p.numero}</strong>
                    <span className="block truncate">{p.lineas}</span>
                  </span>
                  <Espera desde={p.pagado} sobreVerde className="shrink-0" />
                </li>
              ))}
            </ul>
          )}
          <ButtonLink href="/admin/pedidos" variant="claro" className="mt-6">
            {pedidos.length > 4 ? `Ver los ${pedidos.length}` : "Abrir pedidos"}
            <FlechaIcon size={20} />
          </ButtonLink>
        </section>

        <div className="space-y-6">
          <Bloque titulo="Recompensas por entregar" total={canjes.length} href="/admin/recompensas" enlace="Entregar">
            {canjes.length === 0
              ? "Nadie está esperando una recompensa."
              : canjes.slice(0, 3).map((c) => (
                  <p key={c.id} className="flex justify-between gap-3 py-1.5">
                    <span className="truncate">
                      {c.nombre}, {c.persona ?? c.email ?? "sin nombre"}
                    </span>
                    <strong className="shrink-0 text-espresso">{c.codigo}</strong>
                  </p>
                ))}
          </Bloque>

          <Bloque titulo="Agotados" total={agotados.length} href="/admin/catalogo" enlace="Ver la carta">
            {agotados.length === 0
              ? "Todo lo de la carta se puede pedir."
              : agotados.slice(0, 4).map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3">
                    <span className="truncate font-semibold text-espresso">{p.nombre}</span>
                    <InterruptorProducto id={p.id} nombre={p.nombre} disponible={false} />
                  </div>
                ))}
          </Bloque>

          <Bloque titulo="Próximo evento" href="/admin/eventos" enlace="Ver eventos">
            {evento ? (
              <>
                <strong className="block text-lg text-espresso">{evento.titulo}</strong>
                {diaYHora(evento.iniciaAt)} · {evento.confirmadas}
                {evento.aforo ? ` de ${evento.aforo}` : ""} {evento.confirmadas === 1 ? "reserva" : "reservas"}
              </>
            ) : (
              "No hay ningún evento publicado."
            )}
          </Bloque>
        </div>
      </div>

      {r && (
        <section className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b-2 border-espresso pb-2.5">
            <h2 className="font-display text-2xl">El negocio</h2>
            <Link
              href="/admin/metricas"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary-hover underline-offset-4 hover:underline"
            >
              Ver todas las cifras
              <FlechaIcon size={18} />
            </Link>
          </div>
          <dl className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
            <Cifra nombre="Clientes" valor={formatearPuntos(r.miembros)} nota={`${r.miembros30d} nuevos en 30 días`} />
            <Cifra
              nombre="Saldo de clientes"
              valor={formatearDolares(r.saldoTotalCents)}
              nota={`Por servir, en ${r.walletsConSaldo} ${r.walletsConSaldo === 1 ? "cuenta" : "cuentas"}`}
            />
            <Cifra
              nombre="Gift cards vendidas"
              valor={formatearDolares(r.giftcardsGmvCents)}
              nota={`${formatearDolares(r.giftcardsBreakageCents)} sin usar todavía`}
            />
            <Cifra
              nombre="Lista de correo"
              valor={formatearPuntos(r.suscriptores)}
              nota={`${formatearPuntos(r.conMarketing)} clientes aceptan promociones`}
            />
          </dl>
          <p className="mt-5 text-text-muted">
            Lo que se cobra en la caja del local no aparece aquí: la web no está conectada a ella.
          </p>
        </section>
      )}
    </>
  );
}

function Bloque({
  titulo,
  total,
  href,
  enlace,
  children,
}: {
  titulo: string;
  total?: number;
  href: string;
  enlace: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-md bg-surface p-5 shadow-card sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-xl">
          {titulo}
          {!!total && <span className="ml-2.5 tabular-nums text-primary-hover">{total}</span>}
        </h2>
        <Link href={href} className="-my-2 shrink-0 py-2 font-semibold text-primary-hover underline-offset-4 hover:underline">
          {enlace}
        </Link>
      </div>
      <div className="mt-2.5 text-text-muted">{children}</div>
    </section>
  );
}

function Cifra({ nombre, valor, nota }: { nombre: string; valor: string; nota: string }) {
  return (
    <div className="border-b border-border py-5">
      <dt className="font-semibold">{nombre}</dt>
      <dd className="mt-1 font-display text-4xl leading-tight tracking-[-0.02em]">{valor}</dd>
      <dd className="mt-1 text-text-muted">{nota}</dd>
    </div>
  );
}
