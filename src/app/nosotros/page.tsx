import type { Metadata } from "next";
import Image from "next/image";

import { T } from "@/components/T";
import { SunBean } from "@/components/SunBean";
import { ButtonLink } from "@/components/ui/Button";
import { Manifiesto } from "@/components/home/Manifiesto";
import { Titular } from "@/components/movimiento/Titular";
import { BRAND_ASSETS } from "@/lib/brand-assets.generated";
import { ATRIBUTOS, METRICAS, SITE } from "@/lib/site";

/** /nosotros — la fundadora, el manifiesto y el hub. Textos del Brand Book y el deck. */
export const metadata: Metadata = {
  title: "Nosotros",
  description:
    "Siembra nace de la intención de cultivar bienestar y cosechar la mejor versión de cada persona.",
};

export default function NosotrosPage() {
  return (
    <div className="bg-surface pt-[var(--alto-cabecera)]">
      {/* ── La fundadora, delante de su sol ───────────────────────────────── */}
      <section className="relative overflow-hidden bg-mustard text-espresso">
        <div className="relative mx-auto grid max-w-[90rem] px-5 sm:px-8 lg:min-h-[44rem] lg:grid-cols-[1.25fr_1fr]">
          <div className="relative z-10 pt-14 sm:pt-20 lg:pb-20 lg:pt-28">
            <h1 className="entrada entrada-1 font-display text-[clamp(3.4rem,8.6vw,8.75rem)] leading-[0.89] tracking-[-0.04em]">
              <T es="Sembrado con intención." en="Sown with intention." />
            </h1>
            <p className="entrada entrada-2 mt-8 max-w-md text-lg leading-relaxed sm:text-xl">
              <T
                es="Siembra nace de la intención de cultivar bienestar y cosechar la mejor versión de cada persona."
                en="Siembra is born from the intention to cultivate wellbeing and harvest each person's best version."
              />
            </p>
          </div>
          <div className="entrada entrada-3 relative mt-8 h-[30rem] lg:mt-0 lg:h-auto">
            <SunBean
              size={900}
              className="pointer-events-none absolute left-1/2 top-[-6%] -translate-x-1/2 text-avena"
            />
            <Image
              src={BRAND_ASSETS.duenaDeSiembraTransparente.src}
              alt={`${SITE.ceo}, fundadora de SIEMBRA, con el delantal de la casa`}
              width={1600}
              height={1195}
              priority
              sizes="(max-width: 1024px) 160vw, 70rem"
              className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 object-cover object-bottom lg:h-[42rem]"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[90rem] gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div>
          <h2 className="font-display text-[clamp(2.25rem,4.2vw,4rem)] leading-[0.98] tracking-[-0.03em]">
            {SITE.ceo}
          </h2>
          <p className="mt-4 text-lg text-text-muted">
            <T es="Fundadora y CEO" en="Founder and CEO" />, {SITE.legal}
          </p>
        </div>
        <div className="max-w-2xl space-y-6 text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">
          <p>
            <T
              es="Con más de 27 años de trayectoria en mercadeo, hospitalidad y turismo, incluyendo marcas como Marriott y Grupo Posadas, Erika ha dedicado su carrera a crear experiencias que conectan a las personas."
              en="With over 27 years in marketing, hospitality and tourism, including brands like Marriott and Grupo Posadas, Erika has dedicated her career to creating experiences that connect people."
            />
          </p>
          <p>
            <T
              es="Con Siembra lleva esa visión a Condado: un espacio donde el café, el matcha y el bienestar se encuentran con la comunidad frente al mar de Escambrón."
              en="With Siembra she brings that vision to Condado: a space where coffee, matcha and wellbeing meet community by the sea of Escambrón."
            />
          </p>
        </div>
      </section>

      <Manifiesto />

      {/* ── The Wellness Hub ──────────────────────────────────────────────── */}
      <section className="bg-forest py-20 text-avena sm:py-28">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
          <Titular
            className="max-w-5xl font-display text-[clamp(2.75rem,6.4vw,6.75rem)] leading-[0.94] tracking-[-0.035em]"
            es="El corazón gastronómico de The Wellness Hub."
            en="The culinary heart of The Wellness Hub."
          />
          <p className="mt-8 max-w-xl text-lg leading-relaxed">
            <T
              es="Una visión para transformar la playa de Escambrón en un destino de bienestar, deporte y comunidad para locales y visitantes."
              en="A vision to transform Escambrón beach into a destination for wellness, sport and community for locals and visitors alike."
            />
          </p>
          <dl className="mt-16 grid gap-10 border-t border-avena/30 pt-10 sm:grid-cols-3">
            {METRICAS.map((m) => (
              <div key={m.es} className="flex flex-col-reverse">
                <dt className="mt-2 text-lg">
                  <T es={m.es} en={m.en} />
                </dt>
                <dd className="font-display text-[clamp(4rem,8vw,8rem)] leading-none tracking-[-0.04em]">
                  {m.valor}
                  {m.sufijo}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Atributos del Brand Book, compuestos como una sola frase ───────── */}
      <section className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 sm:py-28">
        <h2 className="text-lg font-semibold">
          <T es="Lo que nos define" en="What defines us" />
        </h2>
        <p className="mt-6 font-display text-[clamp(2.25rem,6vw,6rem)] leading-[1.02] tracking-[-0.03em]">
          {ATRIBUTOS.map((a, i) => (
            <span key={a.es} className={i % 2 ? "text-terracota" : "text-olive"}>
              <T es={a.es} en={a.en} />
              {i < ATRIBUTOS.length - 1 ? ", " : "."}
            </span>
          ))}
        </p>
        <div className="mt-12">
          <ButtonLink href="/visitanos">
            <T es="Ven a conocernos" en="Come and meet us" />
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
