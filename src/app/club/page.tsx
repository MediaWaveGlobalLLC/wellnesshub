import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { T } from "@/components/T";
import { Titular } from "@/components/movimiento/Titular";
import { SunBean } from "@/components/SunBean";
import { ButtonLink } from "@/components/ui/Button";
import { TablaRecompensas } from "@/components/club/TablaRecompensas";
import { Planta, type Etapa } from "@/components/marca/Planta";
import { BRAND_ASSETS } from "@/lib/brand-assets.generated";
import { obtenerClubPublico } from "@/lib/lealtad/publico";
import { cn } from "@/lib/cn";

/**
 * /club — el programa de lealtad contado a quien todavía no tiene cuenta.
 *
 * Hasta DEC-016 el Club solo se veía por dentro: `/puntos` pide sesión, así que
 * nadie podía saber qué ganaba antes de registrarse. Niveles, reglas y
 * recompensas se leen de la base; la dueña los cambia desde el panel.
 */
export const metadata: Metadata = {
  title: "Club SIEMBRA",
  description:
    "Gana puntos con cada compra, sube de nivel y canjéalos por recompensas. Así funciona el Club SIEMBRA.",
};

export const revalidate = 300;

const PASOS = [
  {
    titulo: { es: "Crea tu cuenta", en: "Create your account" },
    texto: {
      es: "Es gratis. Tu código QR de miembro vive en el teléfono.",
      en: "It is free. Your member QR code lives on your phone.",
    },
  },
  {
    titulo: { es: "Pide lo de siempre", en: "Order your usual" },
    texto: {
      es: "En la web o en la barra. Los puntos se suman a tu cuenta.",
      en: "Online or at the bar. Points are added to your account.",
    },
  },
  {
    titulo: { es: "Canjéalos", en: "Redeem them" },
    texto: {
      es: "Elige tu recompensa, enseña el código y es tuya.",
      en: "Choose your reward, show the code and it is yours.",
    },
  },
];

/** Color de cada nivel, de la tierra a la flor. */
const FONDO_NIVEL: Record<string, string> = {
  semilla: "bg-espresso text-avena",
  brote: "bg-forest text-teatree",
  raiz: "bg-olive text-surface",
  florecer: "bg-mustard text-espresso",
};

export default async function ClubPage() {
  const { niveles, reglas, recompensas } = await obtenerClubPublico();

  return (
    <div className="bg-surface pt-[var(--alto-cabecera)]">
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="overflow-hidden bg-forest text-avena">
        <div className="mx-auto grid max-w-[90rem] gap-10 px-5 sm:px-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div className="pt-16 sm:pt-20 lg:pb-24 lg:pt-28">
            <h1 className="entrada entrada-1 font-display text-[clamp(3.5rem,9vw,9rem)] leading-[0.88] tracking-[-0.04em]">
              <T es="Siembra hoy, cosecha siempre." en="Sow today, harvest always." />
            </h1>
            <p className="entrada entrada-2 mt-8 max-w-md text-lg leading-relaxed sm:text-xl">
              <T
                es="Cada compra en SIEMBRA suma puntos. Tú decides en qué se convierten."
                en="Every SIEMBRA purchase earns points. You decide what they become."
              />
            </p>
            <div className="entrada entrada-3 mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <ButtonLink href="/registro">
                <T es="Únete gratis" en="Join for free" />
              </ButtonLink>
              <Link href="/iniciar-sesion" className="enlace-vivo font-semibold">
                <T es="Ya tengo cuenta" en="I have an account" />
              </Link>
            </div>
          </div>
          {/* La foto entra por el medio sol del logotipo, con sus rayos detrás. */}
          <div className="entrada entrada-2 relative mx-auto w-[min(78vw,27rem)] pt-20 lg:pt-28">
            <svg
              viewBox="-60 -60 120 60"
              aria-hidden="true"
              className="absolute left-1/2 top-0 w-[142%] -translate-x-1/2 text-mustard lg:top-6"
              fill="none"
              stroke="currentColor"
              strokeWidth={0.9}
              strokeLinecap="round"
            >
              {Array.from({ length: 17 }, (_, i) => {
                const a = ((-170 + i * 10) * Math.PI) / 180;
                const p = (r: number) =>
                  `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
                return <path key={i} d={`M${p(47)} L${p(i % 2 ? 53 : 58)}`} />;
              })}
            </svg>
            <div className="arco relative aspect-[4/5]">
              <Image
                src={BRAND_ASSETS.siembraEmployeeStockPhoto.src}
                alt="Barista de SIEMBRA ofreciendo un matcha frío"
                fill
                priority
                sizes="(max-width: 1024px) 78vw, 27rem"
                className="object-cover object-[45%_50%]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Cómo funciona ─────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 sm:py-28">
        <Titular
 className="font-display text-[clamp(2.5rem,5vw,4.75rem)] leading-none tracking-[-0.03em]"
 es="Así funciona" en="How it works"
/>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {PASOS.map((p, i) => (
            <li key={p.titulo.es} className="border-t-2 border-espresso pt-5">
              <p aria-hidden className="font-display text-7xl leading-none text-terracota">
                {i + 1}
              </p>
              <h3 className="mt-6 font-display text-3xl leading-tight">
                <T {...p.titulo} />
              </h3>
              <p className="mt-3 max-w-xs text-lg leading-relaxed text-text-muted">
                <T {...p.texto} />
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Niveles ───────────────────────────────────────────────────────── */}
      {niveles.length > 0 && (
        <section>
          <h2 className="sr-only">
            <T es="Los niveles del Club" en="Club levels" />
          </h2>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4">
            {niveles.map((n) => (
              <li
                key={n.clave}
                className={cn("flex flex-col px-6 pb-10 pt-12 sm:px-8", FONDO_NIVEL[n.clave])}
              >
                <Planta etapa={n.clave as Etapa} className="mx-auto h-auto w-full max-w-64" />
                <h3 className="mt-10 font-display text-[clamp(2.5rem,3.6vw,3.75rem)] leading-none tracking-[-0.03em]">
                  {n.etiqueta}
                </h3>
                <p className="mt-3 text-lg">
                  {n.minimo === 0 ? (
                    <T es="Desde el primer día" en="From day one" />
                  ) : (
                    <>
                      <T es="Desde" en="From" /> {n.minimo.toLocaleString("en-US")}{" "}
                      <T es="puntos" en="points" />
                    </>
                  )}
                </p>
                {n.descripcion && <p className="mt-3 leading-relaxed">{n.descripcion}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* ── Recompensas ───────────────────────────────────────────────────── */}
      {recompensas.length > 0 && (
        <section className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 sm:py-28">
          <Titular
 className="mb-12 max-w-4xl font-display text-[clamp(2.5rem,5.6vw,5.5rem)] leading-[0.95] tracking-[-0.035em]"
 es="¿Qué te llevas con tus puntos?" en="What do your points get you?"
/>
          <TablaRecompensas recompensas={recompensas} />
        </section>
      )}

      {/* ── Formas de ganar ───────────────────────────────────────────────── */}
      {reglas.length > 0 && (
        <section className="bg-avena py-20 sm:py-28">
          <div className="mx-auto grid max-w-[90rem] gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.4fr]">
            <Titular
 className="font-display text-[clamp(2.5rem,5vw,4.75rem)] leading-[0.95] tracking-[-0.03em] lg:sticky lg:top-32 lg:self-start"
 es="Formas de ganar puntos" en="Ways to earn points"
/>
            <ul>
              {reglas.map((r) => (
                <li
                  key={r.clave}
                  className="flex items-baseline justify-between gap-8 border-b border-espresso/25 py-5 first:border-t"
                >
                  <span className="text-lg sm:text-xl">{r.etiqueta}</span>
                  <span className="shrink-0 font-display text-4xl leading-none sm:text-5xl">
                    +{r.puntos.toLocaleString("en-US")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── Cierre ────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-terracota py-24 text-surface sm:py-32">
        <SunBean
          size={760}
          className="pointer-events-none absolute -right-40 -top-10 opacity-20"
        />
        <div className="relative mx-auto max-w-[90rem] px-5 sm:px-8">
          <Titular
 className="max-w-4xl font-display text-[clamp(3rem,8vw,8rem)] leading-[0.9] tracking-[-0.04em]"
 es="Tu primera semilla." en="Your first seed."
/>
          <div className="mt-10">
            <ButtonLink href="/registro" variant="claro">
              <T es="Crear mi cuenta" en="Create my account" />
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
