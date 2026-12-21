import type { Metadata } from "next";
import Image from "next/image";

import { T } from "@/components/T";
import { EstadoLocal } from "@/components/marca/EstadoLocal";
import { Titular } from "@/components/movimiento/Titular";
import { MapaIsla } from "@/components/visita/MapaIsla";
import { BRAND_ASSETS } from "@/lib/brand-assets.generated";
import { SITE } from "@/lib/site";

/** /visitanos — dónde está, cuándo abre y cómo llamar. */
export const metadata: Metadata = {
  title: "Visítanos",
  description: `SIEMBRA, ${SITE.address}. Abierto todos los días, ${SITE.hours}.`,
};

const ENLACE =
  "underline decoration-terracota decoration-2 underline-offset-[6px] transition-colors hover:text-primary-hover";

export default function VisitanosPage() {
  return (
    <div className="bg-avena pt-[var(--alto-cabecera)] text-espresso">
      <section className="mx-auto max-w-[90rem] px-5 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20">
        <h1 className="entrada entrada-1 font-display text-[clamp(3.5rem,11vw,11rem)] leading-[0.88] tracking-[-0.04em]">
          <T es="Estamos en Condado." en="We are in Condado." />
        </h1>
        <div className="entrada entrada-2 mt-28 sm:mt-32">
          <MapaIsla etiqueta="Abrir SIEMBRA en Google Maps" />
        </div>
      </section>

      <section className="bg-surface">
        <dl className="mx-auto grid max-w-[90rem] gap-12 px-5 py-20 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr] md:gap-10 sm:py-24">
          <div>
            <dt className="text-text-muted">
              <T es="Dirección" en="Address" />
            </dt>
            <dd className="mt-2 max-w-md font-display text-3xl leading-tight sm:text-4xl">
              {SITE.address}
            </dd>
            <dd className="mt-5 text-lg font-semibold">
              <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className={ENLACE}>
                <T es="Abrir en Google Maps" en="Open in Google Maps" />
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-text-muted">
              <T es="Todos los días" en="Every day" />
            </dt>
            <dd className="mt-2 font-display text-3xl leading-tight sm:text-4xl">{SITE.hours}</dd>
            <dd className="mt-5 text-lg font-semibold">
              <EstadoLocal />
            </dd>
          </div>
          <div>
            <dt className="text-text-muted">
              <T es="Llámanos" en="Call us" />
            </dt>
            <dd className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
              <a href={`tel:${SITE.phone.replace(/[^\d]/g, "")}`}>{SITE.phone}</a>
            </dd>
            <dd className="mt-5 text-lg font-semibold">
              <a
                href={SITE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={ENLACE}
              >
                {SITE.instagram}
              </a>
            </dd>
          </div>
        </dl>
      </section>

      <section className="grid bg-forest text-avena lg:grid-cols-2">
        <div className="relative aspect-[5/4] overflow-hidden lg:aspect-auto lg:min-h-[40rem]">
          <Image
            src={BRAND_ASSETS.siembraCoffeeYMatcha.src}
            alt="Un café y un matcha de SIEMBRA al sol, entre palmas"
            fill
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="foto-acerca object-cover"
          />
        </div>
        <div className="flex flex-col justify-center px-5 py-16 sm:px-8 lg:px-[max(3rem,6vw)]">
          <Titular
            className="font-display text-[clamp(2.5rem,5vw,5rem)] leading-[0.95] tracking-[-0.035em]"
            es="A pasos de la playa de Escambrón."
            en="Steps from Escambrón beach."
          />
          <p className="mt-6 max-w-md text-lg leading-relaxed">
            <T
              es="SIEMBRA es el corazón gastronómico de The Wellness Hub. Ven antes de nadar, después de correr o cuando te haga falta una pausa."
              en="SIEMBRA is the culinary heart of The Wellness Hub. Come before a swim, after a run or whenever you need a break."
            />
          </p>
        </div>
      </section>
    </div>
  );
}
