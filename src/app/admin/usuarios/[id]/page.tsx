import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { AccionesCuenta } from "@/components/admin/clientes/AccionesCuenta";
import { BotonesRegla } from "@/components/admin/lealtad/BotonesRegla";
import { Cabecera } from "@/components/admin/ui/Cabecera";
import { fechaCompleta, nombreNivel } from "@/lib/admin/formato";
import { formatearDolares, formatearPuntos } from "@/lib/loyalty";
import { obtenerFicha, type Movimiento } from "@/lib/services/admin-consultas";
import { actorPuede, exigirAdmin } from "@/lib/services/admin-service";
import { listarReglas } from "@/lib/services/lealtad-admin";
import { formatearTelefono } from "@/lib/telefono";
import { usuarioIdSchema } from "@/lib/validation/admin";

export const metadata: Metadata = {
  title: "Cliente · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** Los tipos son claves de base de datos; aquí se dicen en español. */
const TIPO: Record<string, string> = {
  gift_card_redemption: "Gift card canjeada",
  purchase: "Compra",
  refund: "Devolución",
  promotion: "Promoción",
  admin_adjustment: "Ajuste del equipo",
  expiration: "Vencimiento",
  correction: "Corrección",
  earn: "Puntos ganados",
  redeem: "Puntos gastados",
};

export default async function FichaUsuarioPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await exigirAdmin();
  if (!actor) redirect("/");

  const { id } = await params;

  // Validar el id ANTES de consultar: un id que no es un id es un 404, no un
  // error 22P02 de Postgres.
  if (!usuarioIdSchema.safeParse(id).success) notFound();

  // El mostrador ve el saldo actual —lo necesita para responder «¿cuánto
  // tengo?»— pero no el historial de movimientos, que dice dónde y cuándo gasta
  // una persona.
  const verLedger = actorPuede(actor, "ver_ledger");
  const puedeAjustar = actorPuede(actor, "ajustar_saldo");
  const puedeAplicar = actorPuede(actor, "aplicar_regla");

  const [ficha, reglas] = await Promise.all([
    obtenerFicha(id),
    // Solo las que se pueden dar a mano: las automáticas ya las da el sistema y
    // darlas otra vez duplicaría el bono.
    puedeAplicar ? listarReglas() : Promise.resolve([]),
  ]);
  if (!ficha) notFound();

  const manuales = reglas.filter((r) => r.aplicacion === "manual" && r.activa);

  return (
    <>
      <Cabecera
        volver={{ href: "/admin/usuarios", texto: "Clientes" }}
        titulo={ficha.nombre}
        descripcion={
          <>
            {ficha.memberId} · {ficha.email ?? "sin correo"}
            {ficha.telefono && <> · {formatearTelefono(ficha.telefono)}</>}
          </>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.25fr]">
        <section className="rounded-md bg-forest p-6 text-avena sm:p-8">
          <dl>
            <div>
              <dt>Saldo para gastar</dt>
              <dd className="font-display text-5xl leading-tight tracking-[-0.02em]">
                {formatearDolares(ficha.saldoCents)}
              </dd>
            </div>
          </dl>
          <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-avena/25 pt-5">
            <div>
              <dt>Puntos</dt>
              <dd className="font-display text-3xl">{formatearPuntos(ficha.puntos)}</dd>
            </div>
            <div>
              <dt>Nivel</dt>
              <dd className="font-display text-3xl">{nombreNivel(ficha.nivel)}</dd>
            </div>
          </dl>
          <p className="mt-6 text-sm">Cliente desde el {fechaCompleta(ficha.alta)}</p>
        </section>

        <div className="space-y-6">
          {puedeAplicar && (
            <section className="rounded-md bg-surface p-6 shadow-card">
              <h2 className="font-display text-xl">Dar puntos</h2>
              <p className="mt-1 text-text-muted">Toca lo que hizo el cliente. Los puntos se suman solos.</p>
              <div className="mt-4">
                <BotonesRegla userId={ficha.id} reglas={manuales} />
              </div>
            </section>
          )}
          {puedeAjustar && (
            <section className="rounded-md bg-surface p-6 shadow-card">
              <h2 className="font-display text-xl">Corregir la cuenta</h2>
              <p className="mt-1 text-text-muted">
                Para compensar un error o devolver algo. El saldo es dinero; los puntos no.
              </p>
              <AccionesCuenta userId={ficha.id} saldoCents={ficha.saldoCents} puntos={ficha.puntos} />
            </section>
          )}
        </div>
      </div>

      {verLedger && (
        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <Movimientos titulo="Movimientos de saldo" lista={ficha.movimientosWallet} formato={formatearDolares} />
          <Movimientos
            titulo="Movimientos de puntos"
            lista={ficha.movimientosPuntos}
            formato={(n) => `${formatearPuntos(n)} pts`}
          />
        </div>
      )}
    </>
  );
}

function Movimientos({
  titulo,
  lista,
  formato,
}: {
  titulo: string;
  lista: Movimiento[];
  formato: (n: number) => string;
}) {
  return (
    <section>
      <h2 className="border-b-2 border-espresso pb-2.5 font-display text-2xl">{titulo}</h2>
      {lista.length === 0 ? (
        <p className="py-4 text-text-muted">Todavía no hay ninguno.</p>
      ) : (
        <ul>
          {lista.map((m) => {
            const tipo = TIPO[m.tipo] ?? m.tipo;
            return (
              <li key={m.id} className="flex items-start justify-between gap-4 border-b border-border py-3.5">
                <div className="min-w-0">
                  <p className="font-semibold">{m.descripcion ?? tipo}</p>
                  <p className="text-text-muted">
                    {fechaCompleta(m.fecha)}
                    {m.descripcion && ` · ${tipo}`}
                  </p>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p className={`text-lg font-semibold ${m.cantidad > 0 ? "text-forest" : "text-danger"}`}>
                    {m.cantidad > 0 ? "+" : "−"}
                    {formato(Math.abs(m.cantidad))}
                  </p>
                  <p className="text-text-muted">quedó {formato(m.saldoDespues)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
