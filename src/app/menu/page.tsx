import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { T } from "@/components/T";
import { SunBean } from "@/components/SunBean";
import { ButtonLink } from "@/components/ui/Button";
import { EstadoLocal } from "@/components/marca/EstadoLocal";
import { IndiceMenu } from "@/components/menu/IndiceMenu";
import { estiloDe } from "@/components/menu/estilo";
import { LeafIcon, MasIcon } from "@/components/icons";
import { BRAND_ASSETS } from "@/lib/brand-assets.generated";
import { obtenerCatalogo } from "@/lib/catalogo/service";
import {
  precioDeCarta,
  soloDisponibles,
  type CategoriaCatalogo,
  type ProductoCatalogo,
} from "@/lib/catalogo/tipos";
import { cn } from "@/lib/cn";

/**
 * /menu — carta oficial, con índice fijo a la izquierda (DEC-016).
 *
 * Los precios vienen del catálogo en base de datos (`0011_catalogo.sql`),
 * sembrado desde la transcripción del PDF oficial: un pedido necesita centavos
 * enteros y un identificador por producto, y subir el precio del café no puede
 * exigir un despliegue.
 *
 * Cero productos inventados: `tests/integration/catalogo-fidelidad.test.ts`
 * compara el catálogo contra la carta original y falla si difieren.
 */
export const metadata: Metadata = {
  title: "Menú",
  description:
    "Barra de matcha, cafés, bebidas para tu piel y pastelería. Precios en USD. SIEMBRA, Condado.",
};

/**
 * La carta se sirve estática y se refresca sola cada 5 minutos.
 *
 * Sin esto quedaría horneada en el build, y cambiar el precio de un café
 * exigiría desplegar. Con revalidación, el visitante recibe HTML ya generado y
 * el cambio entra solo en la siguiente ventana.
 */
export const revalidate = 300;

/** Contenido de una fila. Es el mismo se pueda pedir o no. */
function Fila({ producto, pedible }: { producto: ProductoCatalogo; pedible: boolean }) {
  return (
    <>
      {/*
        Foto solo si el producto la tiene asignada. Sin ella la fila es
        tipográfica: `docs/11` pide listar el asset que falta, no rellenarlo.
      */}
      {producto.imagen && (
        <span className="relative size-20 shrink-0 overflow-hidden rounded-sm">
          <Image src={producto.imagen.src} alt="" fill sizes="80px" className="object-cover" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 font-display text-[1.45rem] leading-tight">
          {producto.nombre}
          {producto.destacado && (
            <LeafIcon size={17} className="shrink-0 text-olive" title="Favorito de la casa" />
          )}
        </span>
        {producto.nota && <span className="mt-0.5 block text-text-muted">{producto.nota}</span>}
        <span className="mt-1 block tabular-nums">${precioDeCarta(producto.variantes)}</span>
      </span>
      {pedible && (
        <span
          aria-hidden
          className="btn-pill flex size-11 shrink-0 items-center justify-center border-[1.5px] border-espresso/40 transition-colors duration-300 group-hover:border-terracota group-hover:bg-terracota group-hover:text-surface"
        >
          <MasIcon size={20} />
        </span>
      )}
    </>
  );
}

function Seccion({ seccion, pedible }: { seccion: CategoriaCatalogo; pedible: boolean }) {
  const { fondo, recorte } = estiloDe(seccion);

  return (
    <section
      id={seccion.slug}
      aria-labelledby={`t-${seccion.slug}`}
      className="group/sec scroll-mt-32 lg:scroll-mt-28"
    >
      <div className={cn("relative mt-10 flex min-h-36 items-center rounded-lg sm:min-h-44", fondo)}>
        <div className="relative z-10 max-w-[62%] px-6 py-8 sm:px-10">
          <h2
            id={`t-${seccion.slug}`}
            className="font-display text-[clamp(1.9rem,3.6vw,3.25rem)] leading-[0.98] tracking-[-0.025em]"
          >
            {seccion.nombre}
          </h2>
          {seccion.etiquetaTamanos && <p className="mt-2">{seccion.etiquetaTamanos}</p>}
        </div>
        {/* El recorte asoma por arriba y se corta en el borde de abajo. */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-10 bottom-0 right-0 w-[45%] overflow-hidden rounded-br-lg sm:w-[38%]"
        >
          {recorte ? (
            <Image
              src={recorte.src}
              alt=""
              width={recorte.width}
              height={recorte.height}
              sizes="26rem"
              className="absolute left-1/2 top-1 h-44 w-auto sm:h-[17rem] max-w-none -translate-x-1/2"
            />
          ) : (
            <SunBean size={260} className="absolute left-1/2 top-12 -translate-x-1/2 opacity-60" />
          )}
        </div>
      </div>

      <ul className="mt-4 grid gap-x-12 md:grid-cols-2">
        {seccion.productos.map((p) => {
          // Un extra se añade a una bebida: suelto no es un pedido.
          const conEnlace = pedible && !p.esModificador;
          const clase = "flex min-h-28 items-center gap-5 border-b border-espresso/15 py-4";
          return (
            <li key={p.id}>
              {conEnlace ? (
                <Link href={`/pedir?anadir=${p.slug}`} className={cn("group", clase)}>
                  <Fila producto={p} pedible />
                </Link>
              ) : (
                <div className={clase}>
                  <Fila producto={p} pedible={false} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default async function MenuPage() {
  const { categorias } = await obtenerCatalogo();

  // Lo apagado en el panel no llega a la carta. Ver `soloDisponibles`.
  const visibles = soloDisponibles(categorias);
  const hoy = visibles.filter((c) => c.estado === "hoy");
  const pronto = visibles.filter((c) => c.estado === "pronto");
  const indice = [...hoy, ...pronto].map((c) => ({
    slug: c.slug,
    nombre: c.nombre,
    pronto: c.estado === "pronto",
  }));

  return (
    <div className="bg-surface pt-[var(--alto-cabecera)]">
      <section className="relative overflow-hidden bg-teatree text-forest">
        <div className="mx-auto grid max-w-[90rem] items-end px-5 sm:px-8 lg:grid-cols-[1.25fr_1fr]">
          <div className="relative z-10 pb-6 pt-14 sm:pt-20 lg:pb-20 lg:pt-28">
            <h1 className="entrada entrada-1 font-display text-[clamp(3.1rem,7.4vw,7.25rem)] leading-[0.92] tracking-[-0.035em]">
              <T es="Café que eleva, matcha que calma." en="Coffee that lifts, matcha that calms." />
            </h1>
            <p className="entrada entrada-2 mt-6 max-w-md text-lg leading-relaxed">
              <T
                es="Elige lo que te apetece, págalo y recógelo en Condado. Precios en USD."
                en="Pick what you feel like, pay and collect it in Condado. Prices in USD."
              />
            </p>
          </div>
          <div className="entrada entrada-3 relative -mb-10 h-64 sm:h-80 lg:-mb-16 lg:h-[25rem] xl:h-[34rem]">
            <Image
              src={BRAND_ASSETS.coffeeMatchaSplashDuo.src}
              alt="Un café caliente y un matcha frío de SIEMBRA salpicando"
              width={1600}
              height={1195}
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="flota absolute left-1/2 top-1/2 h-full w-auto max-w-none -translate-x-1/2 -translate-y-1/2"
            />
          </div>
        </div>
      </section>

      {/*
        Con todo apagado esto se queda sin secciones, y un índice vacío parece la
        página a medio cargar. Es un estado alcanzable: el panel permite apagarlo
        todo.
      */}
      {indice.length === 0 ? (
        <p className="mx-auto max-w-xl px-5 py-24 text-lg leading-relaxed sm:px-8">
          <T
            es="Estamos actualizando la carta. Escríbenos por Instagram o pásate por el local y te contamos qué hay hoy."
            en="We are updating the menu. Message us on Instagram or stop by and we will tell you what is on today."
          />
        </p>
      ) : (
        <div className="mx-auto max-w-[90rem] px-5 pb-20 sm:px-8 lg:grid lg:grid-cols-[14rem_1fr] lg:gap-16 lg:pb-28 lg:pt-12">
          <IndiceMenu secciones={indice} />
          <div className="space-y-14 pt-6 sm:space-y-20 lg:pt-0">
            {hoy.map((s) => (
              <Seccion key={s.id} seccion={s} pedible />
            ))}

            {pronto.length > 0 && (
              <div className="space-y-14 border-t border-espresso/15 pt-14 sm:space-y-20">
                <p className="font-display text-[clamp(2rem,4vw,3.5rem)] leading-none tracking-[-0.03em]">
                  <T es="Próximamente en la barra" en="Coming soon to the bar" />
                </p>
                {pronto.map((s) => (
                  <Seccion key={s.id} seccion={s} pedible={false} />
                ))}
              </div>
            )}

            <p className="max-w-2xl leading-relaxed text-text-muted">
              <T
                es="Los tamaños 12 oz / 16 oz aplican donde se indica. Los extras se añaden a cualquier bebida por $1.00. Menú sujeto a disponibilidad: estamos en temporada de soft opening."
                en="12 oz / 16 oz sizes apply where shown. Extras can be added to any drink for $1.00. Menu subject to availability: we are in soft opening season."
              />
            </p>
          </div>
        </div>
      )}

      {/* Barra de recogida. Solo en escritorio: en teléfono el botón de pedir va
          en la cabecera y abajo vive la barra de la cuenta. */}
      <div className="sticky bottom-0 z-30 hidden bg-forest text-avena lg:block">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-8 px-8 py-4">
          <p>
            <T es="Recogida en 1024 Ashford Avenue, Condado" en="Pickup at 1024 Ashford Avenue, Condado" />
            <span aria-hidden className="mx-3">
              ·
            </span>
            <EstadoLocal className="font-semibold" />
          </p>
          <ButtonLink href="/pedir" variant="claro" size="md" className="min-h-11">
            <T es="Empieza tu pedido" en="Start an order" />
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
