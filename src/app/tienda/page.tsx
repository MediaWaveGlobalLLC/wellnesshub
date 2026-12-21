import type { Metadata } from "next";
import Image from "next/image";

import { T } from "@/components/T";
import { PageHero } from "@/components/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Titular } from "@/components/movimiento/Titular";
import { BRAND_ASSETS } from "@/lib/brand-assets.generated";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/cn";

/** /tienda — escaparate de la mercancía oficial. Se compra en el local. */
export const metadata: Metadata = {
  title: "Tienda",
  description: "La mercancía oficial de SIEMBRA: totes, vasos, tazas y camisetas. En Condado.",
};

const PRODUCTOS = [
  {
    foto: BRAND_ASSETS.siembraBagToteCupMockup,
    nombre: { es: "Tote y vaso", en: "Tote and cup" },
    detalle: { es: "Bolsa reutilizable y vaso de la casa", en: "Reusable tote and house cup" },
  },
  {
    foto: BRAND_ASSETS.siembraTShirtAndMatchaMockup,
    nombre: { es: "Camiseta Siembra", en: "Siembra T-shirt" },
    detalle: {
      es: "Algodón orgánico con el isotipo solar",
      en: "Organic cotton with the solar mark",
    },
  },
  {
    foto: BRAND_ASSETS.siembraToteCupsMugNapkinsPromo,
    nombre: { es: "Colección para llevar", en: "To-go collection" },
    detalle: { es: "Taza, vaso y servilletas de la marca", en: "Mug, cup and branded napkins" },
  },
  {
    foto: BRAND_ASSETS.siembraBagNapkinsMenuPromo,
    nombre: { es: "Bolsa y menú", en: "Bag and menu" },
    detalle: { es: "Empaque y detalles de la experiencia", en: "Packaging and details" },
  },
];

export default function TiendaPage() {
  return (
    <>
      <PageHero
        title={<T es="Llévate Siembra." en="Take Siembra home." />}
        subtitle={
          <T
            es="Nuestra mercancía oficial, disponible en el local de Condado."
            en="Our official merchandise, available at the Condado café."
          />
        }
      />

      <section className="bg-surface py-16 sm:py-24">
        <ul className="mx-auto grid max-w-[90rem] gap-x-6 gap-y-14 px-5 sm:px-8 lg:grid-cols-12">
          {PRODUCTOS.map((p, i) => (
            <li
              key={p.nombre.es}
              className={cn("lg:col-span-5", (i === 0 || i === 3) && "lg:col-span-7")}
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg lg:aspect-auto lg:h-[34rem]">
                <Image
                  src={p.foto.src}
                  alt={p.nombre.es}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="foto-acerca object-cover"
                />
              </div>
              <h2 className="mt-5 font-display text-3xl">
                <T {...p.nombre} />
              </h2>
              <p className="mt-1 text-lg text-text-muted">
                <T {...p.detalle} />
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-terracota py-20 text-surface sm:py-28">
        <div className="mx-auto grid max-w-[90rem] gap-10 px-5 sm:px-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <Titular
            className="font-display text-[clamp(2.75rem,6.4vw,6.75rem)] leading-[0.94] tracking-[-0.035em]"
            es="Está en la barra, esperándote."
            en="It is at the bar, waiting for you."
          />
          <div>
            <p className="max-w-md text-lg leading-relaxed">
              <T es="Toda la mercancía está en" en="All our merchandise is at" /> {SITE.address}.
            </p>
            <div className="mt-8">
              <ButtonLink href="/visitanos" variant="claro">
                <T es="Cómo llegar" en="Get directions" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
