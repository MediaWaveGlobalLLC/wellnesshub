import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Card } from "@/components/ui/Surface";
import { Reveal } from "@/components/Reveal";
import { EmptyState } from "@/components/states";
import { crearClienteServidor } from "@/lib/supabase/server";
import { supabaseConfigurado } from "@/lib/supabase/env";
import { BRAND_ASSETS } from "@/lib/brand-assets.generated";
import { CalendarIcon, CupIcon, PinIcon, LeafIcon } from "@/components/icons";
import {
  EXPERIENCIA_DIA,
  WELLNESS_PROGRAM,
  SPORTS_PROGRAM,
  CALENDARIO,
  AMBIENTAL,
} from "@/lib/site";

/**
 * /comunidad — ruta del contrato (`config/route-contracts.json`).
 *
 * `docs/02` la define como "eventos y talleres". Reúne los eventos reales de la
 * base con la programación del deck oficial: el día en SIEMBRA, los programas
 * de bienestar y deporte, el calendario anual y el compromiso ambiental.
 *
 * Todo el contenido sale de `src/lib/site.ts`, transcrito del deck y del menú
 * oficiales. Cero texto inventado.
 */
export const metadata: Metadata = {
  title: "Comunidad",
  description:
    "Talleres, encuentros y programación de bienestar de SIEMBRA en Condado, Puerto Rico.",
};

export const dynamic = "force-dynamic";

const ZONA = "America/Puerto_Rico";

function fechaLarga(iso: string): string {
  const t = new Intl.DateTimeFormat("es-PR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: ZONA,
  }).format(new Date(iso));
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function hora(iso: string): string {
  return new Intl.DateTimeFormat("es-PR", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: ZONA,
  }).format(new Date(iso));
}

export default async function ComunidadPage() {
  // Eventos publicados y futuros. RLS ya filtra los borradores.
  let eventos: {
    id: string;
    slug: string;
    title: string;
    description: string | null;
    starts_at: string;
    ends_at: string | null;
    location: string;
  }[] = [];

  if (supabaseConfigurado()) {
    const supabase = await crearClienteServidor();
    const { data } = await supabase
      .from("events")
      .select("id, slug, title, description, starts_at, ends_at, location")
      .gte("starts_at", new Date().toISOString())
      .order("starts_at", { ascending: true })
      .limit(8);
    eventos = data ?? [];
  }

  return (
    <>
      {/* Hero */}
      <section className="grid bg-terracota pt-[var(--alto-cabecera)] text-surface lg:min-h-[46rem] lg:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col justify-end px-5 py-14 sm:px-8 sm:py-20 lg:pl-[max(2rem,calc((100vw-90rem)/2+2rem))]">
          <h1 className="entrada entrada-1 font-display text-[clamp(3.1rem,7.2vw,7.25rem)] leading-[0.9] tracking-[-0.04em]">
            No construimos clientes. Construimos comunidad.
          </h1>
          <p className="entrada entrada-2 mt-8 max-w-md text-lg leading-relaxed">
            Talleres, encuentros y hábitos compartidos. Un espacio donde el café y el matcha son la
            excusa para reunirnos.
          </p>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto">
          <Image
            src={BRAND_ASSETS.siembraTShirtAndMatchaMockup.src}
            alt="Una persona con la camiseta de SIEMBRA y un matcha frío en la mano"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* Próximos eventos — datos reales */}
      <section className="bg-surface py-20 sm:py-28">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-[clamp(2.4rem,5vw,4.5rem)] leading-none tracking-[-0.03em] text-espresso">Reserva tu plaza</h2>
            </div>
            <Link
              href="/perfil/eventos"
              className="enlace-vivo font-semibold text-espresso"
            >
              Gestionar mis reservas
            </Link>
          </div>

          {eventos.length === 0 ? (
            <div className="mt-10">
              <EmptyState
                titulo="Todavía no hay fechas publicadas"
                descripcion="Publicamos talleres, catas y sesiones de bienestar cada mes. Apúntate a la lista en la portada para enterarte."
                accion={{ href: "/", texto: "Ir a la portada" }}
              />
            </div>
          ) : (
            <ul className="mt-8 grid gap-4 lg:grid-cols-2">
              {eventos.map((e) => (
                <li key={e.id}>
                  <Card className="h-full p-6">
                    <p className="font-display text-2xl text-espresso">{e.title}</p>
                    {e.description && (
                      <p className="mt-2 text-sm leading-relaxed text-text-muted">{e.description}</p>
                    )}
                    <ul className="mt-4 space-y-1.5 text-sm text-text-muted">
                      <li className="flex items-center gap-2">
                        <CalendarIcon size={15} /> {fechaLarga(e.starts_at)}
                      </li>
                      <li className="flex items-center gap-2">
                        <CupIcon size={15} /> {hora(e.starts_at)}
                        {e.ends_at ? ` – ${hora(e.ends_at)}` : ""}
                      </li>
                      <li className="flex items-center gap-2">
                        <PinIcon size={15} /> {e.location}
                      </li>
                    </ul>
                    <Link
                      href="/perfil/eventos"
                      className="enlace-vivo mt-5 inline-block font-semibold text-primary-hover"
                    >
                      Reservar
                    </Link>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Un día en SIEMBRA — deck pág. 10 */}
      <section className="grain bg-leche py-20 sm:py-28">
        <div className="mx-auto grid max-w-[90rem] gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <h2 className="font-display text-[clamp(2.4rem,5vw,4.5rem)] leading-none tracking-[-0.03em] text-espresso">
            Desde el amanecer hasta el atardecer.
          </h2>

          <ol className="lg:-mt-5">
            {EXPERIENCIA_DIA.map((h, i) => (
              <li key={h.hora}>
                <Reveal delay={i * 0.05}>
                  <div className="flex gap-6 border-b border-border py-5 last:border-0">
                    <p className="w-28 shrink-0 font-display text-xl text-primary-hover sm:w-36 sm:text-2xl">{h.hora}</p>
                    <div>
                      <p className="text-lg font-semibold text-espresso">{h.es}</p>
                      <p className="mt-0.5 leading-relaxed text-text-muted">{h.descEs}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Programas — deck págs. 12 y 13 */}
      <section className="bg-forest py-14 text-avena sm:py-20">
        <div className="mx-auto grid max-w-[90rem] gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 className="flex items-center gap-4 font-display text-[clamp(2.4rem,5vw,4.5rem)] leading-none tracking-[-0.03em]">
              Bienestar
            </h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {WELLNESS_PROGRAM.map((p) => (
                <li
                  key={p.es}
                  className="rounded-sm border border-avena/25 px-3.5 py-1.5 text-sm text-avena/90"
                >
                  {p.es}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="flex items-center gap-4 font-display text-[clamp(2.4rem,5vw,4.5rem)] leading-none tracking-[-0.03em]">
              Deporte
            </h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {SPORTS_PROGRAM.map((p) => (
                <li
                  key={p.es}
                  className="rounded-sm border border-avena/25 px-3.5 py-1.5 text-sm text-avena/90"
                >
                  {p.es}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Calendario anual — deck pág. 14 */}
      <section className="grain bg-surface py-20 sm:py-28">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
          <h2 className="font-display text-[clamp(2.4rem,5vw,4.5rem)] leading-none tracking-[-0.03em] text-espresso">Doce meses, doce motivos.</h2>

          <ul className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {CALENDARIO.map((c) => (
              <li key={c.mes.es} className="flex gap-4 border-b border-border pb-3">
                <span className="w-24 shrink-0 font-semibold text-primary-hover">
                  {c.mes.es}
                </span>
                <span className="text-espresso">{c.evento.es}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Compromiso ambiental — deck pág. 18 */}
      <section className="grain bg-leche py-20 sm:py-28">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-14">
            <div>
              <h2 className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.02] tracking-[-0.02em] text-espresso">
                Cuidar el lugar donde nos reunimos.
              </h2>
            </div>

            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {AMBIENTAL.map((a) => (
                <li key={a.es}>
                  <span className="flex items-center gap-3 border-b border-espresso/20 pb-3 text-lg"><LeafIcon size={20} className="shrink-0 text-olive" />{a.es}</span>
                </li>
              ))}
            </ul>
          </div>

                  </div>
      </section>
    </>
  );
}
