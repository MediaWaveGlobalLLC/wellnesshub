import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { T } from "@/components/T";
import { Titular } from "@/components/movimiento/Titular";
import { SunBean } from "@/components/SunBean";
import { ButtonLink } from "@/components/ui/Button";
import { FranjaPedido } from "@/components/home/FranjaPedido";
import { Hero } from "@/components/home/Hero";
import { Carril } from "@/components/home/Carril";
import { Manifiesto } from "@/components/home/Manifiesto";
import { NewsletterForm } from "@/components/home/NewsletterForm";
import { TarjetaRegalo } from "@/components/gift-cards/TarjetaRegalo";
import { EstadoLocal } from "@/components/marca/EstadoLocal";
import { ETAPAS, Planta, type Etapa } from "@/components/marca/Planta";
import { estiloDe } from "@/components/menu/estilo";
import { obtenerCatalogo } from "@/lib/catalogo/service";
import { precioDeCarta, precioLegible, soloDisponibles } from "@/lib/catalogo/tipos";
import { obtenerClubPublico } from "@/lib/lealtad/publico";
import { BRAND_ASSETS } from "@/lib/brand-assets.generated";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/cn";

/**
 * Portada — DEC-016.
 *
 * Franja de pedido, hero, tres campañas a pantalla partida que se apilan, la
 * carta en un carril, el manifiesto, el Club, las gift cards y la visita.
 *
 * Los productos y precios salen del catálogo y los niveles de `loyalty_tiers`:
 * nada de lo que cambia en el panel está escrito aquí.
 */
export const metadata: Metadata = {
  title: { absolute: "SIEMBRA — Wellness Hub | Coffee & Matcha Bar" },
  description:
    "Café de especialidad, matcha y hábitos que nutren el cuerpo, la mente y el alma. Condado, San Juan.",
};

export const revalidate = 300;

const CAMPANAS = [
  {
    slug: "matcha",
    panel: "bg-olive text-surface",
    foto: BRAND_ASSETS.siembraMatchaGlassMugPromo,
    alt: "Matcha servido sobre hielo en una taza de cristal de SIEMBRA",
    titulo: { es: "Matcha que calma.", en: "Matcha that calms." },
    texto: {
      es: "Clásico, con fresa, con mango o con plátano. Energía limpia, sabor puro.",
      en: "Classic, strawberry, mango or banana. Clean energy, pure taste.",
    },
    enlace: { href: "/menu#matcha", es: "Ver la barra de matcha", en: "See the matcha bar" },
  },
  {
    slug: "cafes",
    panel: "bg-terracota text-surface",
    foto: BRAND_ASSETS.siembraIcedCoffeePromo,
    alt: "Leche cayendo sobre un café frío en una taza de cristal de SIEMBRA",
    titulo: { es: "Café que te eleva.", en: "Coffee that elevates you." },
    texto: {
      es: "Espresso, cortado, americano y latte. Café de especialidad, hecho para ti.",
      en: "Espresso, cortado, americano and latte. Specialty coffee, made for you.",
    },
    enlace: { href: "/menu#cafes", es: "Ver los cafés", en: "See the coffees" },
  },
  {
    slug: null,
    panel: "bg-forest text-avena",
    foto: BRAND_ASSETS.siembraToteCupsMugNapkinsPromo,
    alt: "Vasos, taza, bolsa y servilletas de SIEMBRA sobre piedra",
    titulo: { es: "Pídelo antes de salir.", en: "Order before you leave." },
    texto: {
      es: "Arma tu pedido, págalo desde el teléfono y recógelo en Ashford Avenue.",
      en: "Build your order, pay from your phone and pick it up on Ashford Avenue.",
    },
    enlace: { href: "/pedir", es: "Pedir para recoger", en: "Order for pickup" },
  },
] as const;

export default async function Home() {
  const [{ categorias }, club] = await Promise.all([obtenerCatalogo(), obtenerClubPublico()]);

  const carta = soloDisponibles(categorias)
    .filter((c) => c.estado === "hoy")
    .map((c) => ({ ...c, productos: c.productos.filter((p) => !p.esModificador) }))
    .filter((c) => c.productos.length > 0);

  /** Precio más bajo de una sección, o null si hoy no hay nada en ella. */
  const desde = (slug: string | null) => {
    const precios = carta
      .find((c) => c.slug === slug)
      ?.productos.flatMap((p) => p.variantes.map((v) => v.precioCents));
    return precios?.length ? precioLegible(Math.min(...precios)) : null;
  };

  const niveles: { clave: string; etiqueta: string; minimo: number | null }[] =
    club.niveles.length > 0
      ? club.niveles
      : ETAPAS.map((clave) => ({ clave, etiqueta: "", minimo: null }));

  return (
    <>
      <FranjaPedido />
      <Hero />

      {/* ── Campañas: foto y panel, alternando de lado ─────────────────────── */}
      <div>
        {CAMPANAS.map((c, i) => {
          const precio = desde(c.slug);
          return (
            <section key={c.titulo.es} className={cn("bloque-pila grid lg:grid-cols-2", c.panel)}>
              <div
                className={cn(
                  "relative aspect-[5/4] overflow-hidden lg:aspect-auto",
                  i % 2 === 1 && "lg:order-2"
                )}
              >
                <Image
                  src={c.foto.src}
                  alt={c.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="foto-acerca object-cover object-[60%_50%]"
                />
              </div>
              <div className="flex flex-col justify-center px-5 py-16 sm:px-8 sm:py-20 lg:px-[max(3rem,6vw)]">
                <Titular
 className="font-display text-[clamp(3rem,6.2vw,6.5rem)] leading-[0.95] tracking-[-0.035em]"
 {...c.titulo}
/>
                <p className="mt-6 max-w-md text-lg leading-relaxed sm:text-xl">
                  <T {...c.texto} />
                </p>
                <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                  <ButtonLink href={c.enlace.href} variant="claro">
                    <T es={c.enlace.es} en={c.enlace.en} />
                  </ButtonLink>
                  {precio && (
                    <p className="text-lg">
                      <T es="Desde" en="From" />{" "}
                      <span className="font-display text-2xl">${precio}</span>
                    </p>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* ── La carta de hoy, en un carril ─────────────────────────────────── */}
      {carta.length > 0 && (
        <section className="relative z-10 bg-surface py-20 sm:py-28">
          <Carril
            titulo={
              <Titular
 className="font-display text-[clamp(2.5rem,5vw,4.75rem)] leading-none tracking-[-0.03em]"
 es="Hoy en la barra" en="Today at the bar"
/>
            }
          >
            {carta.map((c) => {
              const { fondo, recorte } = estiloDe(c);
              return (
                <li
                  key={c.id}
                  className={cn(
                    "group relative flex min-h-[36rem] w-[min(84vw,24rem)] shrink-0 flex-col overflow-hidden rounded-lg p-7",
                    fondo
                  )}
                >
                  <h3 className="font-display text-3xl leading-none">
                    <Link href={`/menu#${c.slug}`}>{c.nombre}</Link>
                  </h3>
                  <ul className="relative z-10 mt-5">
                    {c.productos.slice(0, 5).map((p) => (
                      <li key={p.id}>
                        <Link
                          href={`/pedir?anadir=${p.slug}`}
                          className="group/fila flex items-baseline justify-between gap-4 border-b border-current/25 py-2.5"
                        >
                          <span className="transition-transform duration-300 group-hover/fila:translate-x-1.5">
                            {p.nombre}
                          </span>
                          <span className="shrink-0 font-display text-lg">
                            ${precioDeCarta(p.variantes)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {recorte ? (
                    <div className="asoma pointer-events-none absolute -bottom-28 left-0 h-80 w-full">
                      <Image
                        src={recorte.src}
                        alt=""
                        fill
                        sizes="27rem"
                        className="object-contain object-top"
                      />
                    </div>
                  ) : (
                    <SunBean
                      size={440}
                      className="asoma pointer-events-none absolute -bottom-52 -left-7 opacity-40"
                    />
                  )}
                </li>
              );
            })}
          </Carril>
          <div className="mx-auto mt-10 max-w-[90rem] px-5 sm:px-8">
            <Link href="/menu" className="enlace-vivo font-semibold">
              <T es="Ver el menú completo" en="See the full menu" />
            </Link>
          </div>
        </section>
      )}

      <Manifiesto />

      {/* ── Club: los cuatro niveles, plantados en la misma tierra ─────────── */}
      <section className="overflow-hidden bg-surface pt-20 sm:pt-28">
        <div className="mx-auto grid max-w-[90rem] gap-8 px-5 sm:px-8 lg:grid-cols-[1.35fr_1fr] lg:items-end">
          <Titular
 className="font-display text-[clamp(2.9rem,7vw,7rem)] leading-[0.92] tracking-[-0.035em]"
 es="Cada taza te hace crecer." en="Every cup helps you grow."
/>
          <div className="lg:pb-2">
            <p className="max-w-md text-lg leading-relaxed">
              <T
                es="En el Club SIEMBRA ganas puntos con cada compra, subes de nivel y los canjeas por recompensas."
                en="In Club SIEMBRA you earn points with every purchase, level up and redeem them for rewards."
              />
            </p>
            <div className="mt-7">
              <ButtonLink href="/club">
                <T es="Conoce el Club" en="Discover the Club" />
              </ButtonLink>
            </div>
          </div>
        </div>

        <ol className="mx-auto mt-14 grid max-w-[90rem] grid-cols-2 px-5 sm:mt-20 sm:px-8 lg:grid-cols-4">
          {niveles.map((n) => (
            <li key={n.clave}>
              <Planta etapa={n.clave as Etapa} className="h-auto w-full text-olive" />
              {n.minimo !== null && (
                <div className="pb-14 pt-5 text-center">
                  <h3 className="font-display text-2xl sm:text-3xl">{n.etiqueta}</h3>
                  <p className="mt-1 text-text-muted">
                    {n.minimo === 0 ? (
                      <T es="Desde el primer día" en="From day one" />
                    ) : (
                      <>
                        {n.minimo.toLocaleString("en-US")} <T es="puntos" en="points" />
                      </>
                    )}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* ── Gift cards ────────────────────────────────────────────────────── */}
      <section className="overflow-hidden bg-teatree py-20 text-forest sm:py-28">
        <div className="mx-auto grid max-w-[90rem] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <Titular
 className="font-display text-[clamp(2.75rem,6vw,6rem)] leading-[0.95] tracking-[-0.035em]"
 es="Regala un buen día." en="Give someone a good day."
/>
            <p className="mt-6 max-w-md text-lg leading-relaxed">
              <T
                es="Una gift card de SIEMBRA llega por correo, sirve para todo el menú y no vence."
                en="A SIEMBRA gift card arrives by email, works on the whole menu and never expires."
              />
            </p>
            <div className="mt-9">
              <ButtonLink href="/gift-cards" variant="forest">
                <T es="Enviar una gift card" en="Send a gift card" />
              </ButtonLink>
            </div>
          </div>
          <div className="mx-auto w-[min(74vw,30rem)] py-12">
            <div className="abanico grid *:[grid-area:1/1]">
              <TarjetaRegalo tono="terracota" />
              <TarjetaRegalo tono="forest" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Visita y lista de correo ──────────────────────────────────────── */}
      <section className="grid lg:grid-cols-2">
        <div className="relative min-h-[26rem] overflow-hidden lg:min-h-[46rem]">
          <Image
            src={BRAND_ASSETS.siembraEmployeeStockPhoto.src}
            alt="Barista de SIEMBRA ofreciendo un matcha frío en la barra"
            fill
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="foto-acerca object-cover object-[50%_30%]"
          />
        </div>
        <div className="flex flex-col justify-between gap-16 bg-terracota px-5 py-16 text-surface sm:px-8 lg:px-[max(3rem,5vw)] lg:py-20">
          <div>
            <Titular
 className="font-display text-[clamp(2.75rem,5.4vw,5.5rem)] leading-[0.95] tracking-[-0.035em]"
 es="Te esperamos en Condado." en="See you in Condado."
/>
            <p className="mt-7 text-lg leading-relaxed">
              <EstadoLocal className="font-semibold" />
              <br />
              {SITE.address}
            </p>
            <div className="mt-8">
              <ButtonLink href="/visitanos" variant="claro">
                <T es="Cómo llegar" en="Get directions" />
              </ButtonLink>
            </div>
          </div>
          <div className="border-t border-surface/40 pt-8">
            <p className="mb-5 max-w-md text-lg leading-relaxed">
              <T
                es="Apúntate a la lista y entérate de los talleres y las novedades."
                en="Join the list and hear about workshops and news."
              />
            </p>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}
