import type { Metadata } from "next";

import { T } from "@/components/T";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Surface";
import { Alert } from "@/components/ui/Surface";
import { CompraForm } from "@/components/gift-cards/CompraForm";
import { TarjetaRegalo } from "@/components/gift-cards/TarjetaRegalo";
import { obtenerUsuario } from "@/lib/auth/session";
import { LeafIcon, GiftIcon, HeartIcon } from "@/components/icons";

/**
 * /gift-cards — mockup 03.
 *
 * Hero con tarjetas a los lados (DEC-016), tres razones y la columna de compra
 * en cuatro pasos. El arte de la tarjeta se compone en código (D13): no hay render entre
 * los assets entregados.
 */
export const metadata: Metadata = {
  title: "Gift cards",
  description:
    "Regala café de especialidad, matcha y momentos que nutren. Gift cards de SIEMBRA, digitales o físicas.",
};

export const dynamic = "force-dynamic";

const RAZONES = [
  {
    Icono: LeafIcon,
    titulo: { es: "Válidas en todo", en: "Good for everything" },
    detalle: { es: "Café, matcha y productos.", en: "Coffee, matcha and products." },
  },
  {
    Icono: GiftIcon,
    titulo: { es: "Digital o física", en: "Digital or physical" },
    detalle: { es: "Por correo al instante o a domicilio.", en: "By email right away or by post." },
  },
  {
    Icono: HeartIcon,
    titulo: { es: "Sin vencimiento", en: "No expiry" },
    detalle: { es: "Se usan cuando quieran.", en: "Use it whenever you like." },
  },
];

export default async function GiftCardsPage({
  searchParams,
}: {
  searchParams: Promise<{ cancelado?: string }>;
}) {
  const { cancelado } = await searchParams;
  const usuario = await obtenerUsuario();

  return (
    <>
      {/* Hero: el mensaje al centro y las tarjetas entrando por los lados. */}
      <section className="overflow-hidden bg-teatree pt-[var(--alto-cabecera)] text-forest">
        <div className="mx-auto grid max-w-[100rem] items-center gap-6 px-5 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1fr_minmax(0,40rem)_1fr] lg:gap-0">
          <div className="entrada entrada-3 hidden lg:-ml-24 lg:block lg:-rotate-12 xl:-ml-10">
            <TarjetaRegalo tono="terracota" />
          </div>
          <div className="relative z-10 text-center">
            <h1 className="entrada entrada-1 font-display text-[clamp(3.4rem,7.6vw,7.5rem)] leading-[0.89] tracking-[-0.04em]">
              <T es="Regala un buen día." en="Give a good day." />
            </h1>
            <p className="entrada entrada-2 mx-auto mt-7 max-w-md text-lg leading-relaxed">
              <T
                es="Café, matcha y momentos que nutren, en una tarjeta que no vence."
                en="Coffee, matcha and nourishing moments, on a card that never expires."
              />
            </p>
            <div className="entrada entrada-3 mt-9">
              <ButtonLink href="#comprar" variant="forest">
                <T es="Comprar una gift card" en="Buy a gift card" />
              </ButtonLink>
            </div>
          </div>
          <div className="entrada entrada-3 mt-8 w-[min(76vw,24rem)] rotate-3 max-lg:mx-auto lg:-mr-24 lg:mt-24 lg:w-auto lg:rotate-12 xl:-mr-10">
            <TarjetaRegalo tono="forest" />
          </div>
        </div>
      </section>

      <section className="bg-forest text-avena">
        <ul className="mx-auto grid max-w-[90rem] gap-8 px-5 py-12 sm:grid-cols-3 sm:px-8">
          {RAZONES.map(({ Icono, titulo, detalle }) => (
            <li key={titulo.es} className="flex items-start gap-4">
              <Icono size={30} className="mt-1 shrink-0" />
              <div>
                <h2 className="font-display text-2xl leading-tight">
                  <T {...titulo} />
                </h2>
                <p className="mt-1">
                  <T {...detalle} />
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Compra */}
      <section id="comprar" className="scroll-mt-20 bg-leche py-16 sm:py-24">
        <div className="mx-auto max-w-[var(--container-content)] px-5 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
            <Card className="p-6 sm:p-8">
              <h2 className="font-display text-4xl tracking-[-0.02em] text-espresso">Compra una gift card</h2>

              {cancelado && (
                <div className="mt-5">
                  <Alert>
                    Cancelaste el pago y no se cobró nada. Puedes volver a intentarlo cuando quieras.
                  </Alert>
                </div>
              )}

              <div className="mt-7">
                <CompraForm haySesion={Boolean(usuario)} />
              </div>
            </Card>

            <aside className="space-y-5">
              <TarjetaRegalo tono="terracota" />
              <Card className="p-6">
                <h3 className="font-display text-2xl text-espresso">
                  Cómo funciona
                </h3>
                <ol className="mt-4 space-y-3 text-sm leading-relaxed text-text-muted">
                  <li>
                    <strong className="text-espresso">1.</strong> Eliges monto, formato y a quién va.
                  </li>
                  <li>
                    <strong className="text-espresso">2.</strong> Pagas de forma segura con Stripe.
                  </li>
                  <li>
                    <strong className="text-espresso">3.</strong> Recibe un código único por correo.
                  </li>
                  <li>
                    <strong className="text-espresso">4.</strong> Lo canjea desde su cuenta y el
                    saldo entra directo a sus créditos.
                  </li>
                </ol>
              </Card>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
