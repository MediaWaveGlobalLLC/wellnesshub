import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Ayuda, Cabecera } from "@/components/admin/ui/Cabecera";
import { EmptyState } from "@/components/states";
import { BarrasHorizontales, GraficaLinea } from "@/components/admin/graficas/Grafica";
import { SelectorRango } from "@/components/admin/SelectorRango";
import { variacion } from "@/components/admin/graficas/escala";
import { exigirDuena } from "@/lib/services/admin-service";
import { esRangoValido, RANGOS, type ClaveRango } from "@/lib/services/metricas";
import {
  franjaHoraria,
  NOMBRE_ORIGEN,
  origenVisitas,
  resumenVisitas,
  rutasVisitadas,
  serieVisitas,
} from "@/lib/services/visitas";
import { formatearPuntos } from "@/lib/loyalty";

export const metadata: Metadata = {
  title: "Visitas · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const NUMERO = (v: number) => formatearPuntos(v);

/**
 * «+34 % respecto a los 30 días anteriores», o la frase honesta cuando no hay
 * con qué comparar.
 *
 * `variacion` devuelve `null` si el periodo anterior fue cero, porque «subió un
 * infinito por ciento» no es información. Aquí se traduce a una frase en vez de
 * enseñar un guion, que se leería como un fallo.
 */
function comparacion(actual: number, anterior: number, dias: number): string {
  const v = variacion(actual, anterior);

  if (v === null) {
    return actual === 0
      ? `Sin visitas tampoco en los ${dias} días anteriores.`
      : `Los ${dias} días anteriores no tuvieron ninguna visita, así que no hay porcentaje que dar.`;
  }

  const signo = v >= 0 ? "+" : "−";
  return `${signo}${Math.abs(Math.round(v))} % respecto a los ${dias} días anteriores (${formatearPuntos(anterior)}).`;
}

/** /admin/visitas — cuánta gente entra, adónde y de dónde viene. Solo la dueña. */
export default async function VisitasPage({
  searchParams,
}: {
  searchParams: Promise<{ rango?: string }>;
}) {
  if (!(await exigirDuena())) notFound();

  const { rango: pedido } = await searchParams;
  const rango: ClaveRango = esRangoValido(pedido) ? pedido : "30d";

  const [resumen, serie, rutas, origenes] = await Promise.all([
    resumenVisitas(rango),
    serieVisitas(rango),
    rutasVisitadas(rango),
    origenVisitas(rango),
  ]);

  /*
    «De dónde viene la gente» excluye la navegación interna.

    Quien llega desde Instagram y luego pincha en «Menú» genera una segunda
    visita cuyo referente es esta misma web. Contarla como procedencia haría que
    la categoría mayoritaria fuera siempre «la propia web», que no es una
    respuesta a la pregunta.
  */
  const deFuera = origenes.filter((o) => o.origen !== "interno");
  const totalDeFuera = deFuera.reduce((s, o) => s + o.visitas, 0);

  const hayAlgo = resumen.total > 0;

  return (
    <>
      <Cabecera titulo="Visitas a la web" descripcion="Cuánta gente entra, qué mira y de dónde llega.">
        <SelectorRango base="/admin/visitas" actual={rango} />
      </Cabecera>

      {!hayAlgo ? (
        <EmptyState
          titulo="Todavía no hay visitas contadas"
          descripcion="La cuenta empieza cuando esto se publica. Vuelve en unas horas."
        />
      ) : (
        <>
          <section className="rounded-md bg-surface p-5 shadow-card sm:p-7">
            <h2 className="font-semibold">Visitas</h2>
            <p className="mt-1 font-display text-6xl leading-tight tracking-[-0.03em]">
              {formatearPuntos(resumen.total)}
            </p>
            <p className="mt-1.5 text-text-muted">
              {comparacion(resumen.total, resumen.totalAnterior, RANGOS[rango].dias)}
            </p>
            <div className="mt-6">
              <GraficaLinea serie={serie} titulo="Visitas por periodo" formato={NUMERO} />
            </div>
            <dl className="mt-6 grid gap-x-8 gap-y-4 border-t border-border pt-5 sm:grid-cols-3">
              <Dato nombre="Llegaron de fuera" valor={formatearPuntos(totalDeFuera)} />
              <Dato nombre="Páginas distintas" valor={formatearPuntos(resumen.rutas)} />
              <Dato
                nombre="Hora con más gente"
                valor={resumen.horaPunta === null ? "—" : franjaHoraria(resumen.horaPunta)}
              />
            </dl>
          </section>

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-md bg-surface p-5 shadow-card sm:p-7">
              <h2 className="mb-5 font-display text-2xl">Páginas más vistas</h2>
              <BarrasHorizontales serie={rutas} titulo="Páginas más vistas en el periodo" formato={NUMERO} />
            </section>
            <section className="rounded-md bg-surface p-5 shadow-card sm:p-7">
              <h2 className="mb-5 font-display text-2xl">De dónde llegan</h2>
              <BarrasHorizontales
                serie={deFuera.map((o) => ({ etiqueta: NOMBRE_ORIGEN[o.origen], valor: o.visitas }))}
                titulo="Procedencia del tráfico"
                formato={NUMERO}
              />
            </section>
          </div>
        </>
      )}

      <Ayuda titulo="Qué se cuenta exactamente">
        <p>
          <strong>Visitas, no personas.</strong> No guardamos nada de quien entra, así que no se puede
          saber si dos visitas son de la misma persona.
        </p>
        <p>
          Cuenta cada vez que alguien abre la web. Moverse de una página a otra ya dentro no vuelve a
          sumar. No se cuentan los robots ni tus visitas a este panel.
        </p>
        <p>
          «Directo» es quien escribió la dirección, la tenía guardada o llegó desde una app que no dice
          de dónde viene. El número de Vercel será distinto porque se mide de otra manera.
        </p>
      </Ayuda>
    </>
  );
}

function Dato({ nombre, valor }: { nombre: string; valor: string }) {
  return (
    <div>
      <dt className="text-text-muted">{nombre}</dt>
      <dd className="font-display text-3xl">{valor}</dd>
    </div>
  );
}
