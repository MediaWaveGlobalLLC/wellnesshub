import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Ayuda, Cabecera } from "@/components/admin/ui/Cabecera";
import { EmptyState } from "@/components/states";
import { GraficaBarras, GraficaLinea } from "@/components/admin/graficas/Grafica";
import { SelectorRango } from "@/components/admin/SelectorRango";
import { exigirDuena } from "@/lib/services/admin-service";
import { obtenerResumen } from "@/lib/services/admin-consultas";
import { esRangoValido, seriesDe, total, type ClaveRango } from "@/lib/services/metricas";
import { formatearDolares, formatearPuntos } from "@/lib/loyalty";

export const metadata: Metadata = {
  title: "Cifras · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** Centavos → "$48.50". Para los ejes, donde no cabe el nombre de la moneda. */
const DINERO = (v: number) => formatearDolares(v);
const NUMERO = (v: number) => formatearPuntos(v);

/** Una cifra grande y su gráfica. La respuesta primero; el detalle, debajo. */
function Seccion({
  titulo,
  cifra,
  descripcion,
  ancha,
  children,
}: {
  titulo: string;
  cifra: string;
  descripcion: string;
  ancha?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={`min-w-0 rounded-md bg-surface p-5 shadow-card sm:p-7 ${ancha ? "xl:col-span-2" : ""}`}>
      <h2 className="font-semibold">{titulo}</h2>
      <p className="mt-1 font-display text-5xl leading-tight tracking-[-0.025em]">{cifra}</p>
      <p className="mt-1.5 text-text-muted">{descripcion}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** /admin/metricas — el negocio en el tiempo. Solo la dueña. */
export default async function MetricasPage({
  searchParams,
}: {
  searchParams: Promise<{ rango?: string }>;
}) {
  if (!(await exigirDuena())) notFound();

  const { rango: pedido } = await searchParams;
  const rango: ClaveRango = esRangoValido(pedido) ? pedido : "30d";

  const [resumen, series] = await Promise.all([
    obtenerResumen(),
    seriesDe(
      ["altas", "credito_emitido", "credito_canjeado", "giftcards_gmv", "puntos_emitidos", "puntos_canjeados"],
      rango
    ),
  ]);

  const altas = series.altas!;
  const emitido = series.credito_emitido!;
  const canjeado = series.credito_canjeado!;
  const gmv = series.giftcards_gmv!;
  const puntosDados = series.puntos_emitidos!;
  const puntosGastados = series.puntos_canjeados!;

  const hayAlgo = [altas, emitido, canjeado, gmv].some((s) => total(s) > 0);

  return (
    <>
      <Cabecera titulo="Cifras" descripcion="Lo que ha pasado en la web en el periodo que elijas.">
        <SelectorRango base="/admin/metricas" actual={rango} />
      </Cabecera>

      {!hayAlgo ? (
        <EmptyState
          titulo="Todavía no hay movimiento"
          descripcion="En cuanto alguien se registre o compre una gift card, las gráficas se llenan solas."
        />
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-2">
          <Seccion
            titulo="Clientes nuevos"
            cifra={formatearPuntos(total(altas))}
            descripcion={`En total son ${formatearPuntos(resumen.miembros)}.`}
          >
            <GraficaBarras serie={altas} titulo="Cuentas nuevas por periodo" formato={NUMERO} />
          </Seccion>

          <Seccion
            titulo="Gift cards vendidas"
            cifra={formatearDolares(total(gmv))}
            descripcion={`Hay ${formatearDolares(resumen.giftcardsBreakageCents)} sin usar en ${resumen.giftcardsSinCanjear} ${resumen.giftcardsSinCanjear === 1 ? "tarjeta" : "tarjetas"}.`}
          >
            <GraficaBarras serie={gmv} titulo="Ingresos por gift cards" formato={DINERO} />
          </Seccion>

          <Seccion
            titulo="Saldo que entró en las cuentas"
            cifra={formatearDolares(total(emitido))}
            descripcion={`Los clientes tienen ${formatearDolares(resumen.saldoTotalCents)} por gastar.`}
          >
            <GraficaLinea serie={emitido} titulo="Saldo que entra" formato={DINERO} />
          </Seccion>

          <Seccion
            titulo="Saldo gastado"
            cifra={formatearDolares(total(canjeado))}
            descripcion="Pedidos pagados con el saldo de la cuenta."
          >
            <GraficaBarras serie={canjeado} titulo="Saldo que sale" formato={DINERO} />
          </Seccion>

          <Seccion
            ancha
            titulo="Puntos dados"
            cifra={formatearPuntos(total(puntosDados))}
            descripcion={`Se gastaron ${formatearPuntos(total(puntosGastados))}. Quedan ${formatearPuntos(resumen.puntosTotal)} en las cuentas.`}
          >
            <GraficaLinea serie={puntosDados} titulo="Puntos otorgados" formato={NUMERO} />
          </Seccion>
        </div>
      )}

      <Ayuda titulo="Lo que aquí no se ve">
        <p>
          Lo que se cobra en la caja del local no aparece, porque la web no está conectada a ella. Y
          quien entra, mira la carta y se va está en{" "}
          <Link href="/admin/visitas" className="font-semibold text-primary-hover underline underline-offset-4">
            Visitas a la web
          </Link>
          .
        </p>
      </Ayuda>
    </>
  );
}
