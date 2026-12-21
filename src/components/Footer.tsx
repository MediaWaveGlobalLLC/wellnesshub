"use client";

import Link from "next/link";
import Image from "next/image";

import { useLang } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { BRAND_ASSETS } from "@/lib/brand-assets.generated";
import { Movimiento } from "@/components/movimiento/Movimiento";
import { EstadoLocal } from "@/components/marca/EstadoLocal";

/**
 * Footer Forest — DEC-016.
 *
 * Columnas de enlaces a rutas que existen y, cerrando, el logotipo oficial a
 * todo lo ancho. Los datos de contacto salen de `SITE` (DEC-005).
 */
const COLUMNAS = [
  {
    titulo: { es: "Pide", en: "Order" },
    enlaces: [
      { href: "/menu", es: "Menú", en: "Menu" },
      { href: "/pedir", es: "Pedir para recoger", en: "Order for pickup" },
      { href: "/gift-cards", es: "Gift cards", en: "Gift cards" },
      { href: "/tienda", es: "Mercancía", en: "Merch" },
    ],
  },
  {
    titulo: { es: "Club SIEMBRA", en: "SIEMBRA Club" },
    enlaces: [
      { href: "/club", es: "Cómo funciona", en: "How it works" },
      { href: "/registro", es: "Crear cuenta", en: "Create account" },
      { href: "/puntos", es: "Mis puntos", en: "My points" },
      { href: "/wallet", es: "Mi wallet", en: "My wallet" },
    ],
  },
  {
    titulo: { es: "Conócenos", en: "About us" },
    enlaces: [
      { href: "/nosotros", es: "Nosotros", en: "Our story" },
      { href: "/comunidad", es: "Comunidad y eventos", en: "Community and events" },
      { href: "/visitanos", es: "Cómo llegar", en: "Find us" },
    ],
  },
];

export function Footer() {
  const { lang, t } = useLang();
  const es = lang === "es";

  return (
    <footer className="grain relative z-10 overflow-hidden bg-forest text-leche">
      <div className="mx-auto max-w-[90rem] px-5 pt-16 sm:px-8 sm:pt-24">
        <div className="grid gap-12 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_1.3fr]">
          {COLUMNAS.map((c) => (
            <div key={c.titulo.es}>
              <h2 className="font-display text-xl text-avena">{t(c.titulo)}</h2>
              <ul className="mt-4">
                {c.enlaces.map((e) => (
                  <li key={e.href}>
                    <Link
                      href={e.href}
                      className="inline-block py-1.5 text-[0.95rem] text-leche/85 transition-colors hover:text-avena"
                    >
                      {t(e)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <address className="not-italic sm:col-span-3 lg:col-span-1">
            <h2 className="font-display text-xl text-avena">
              <EstadoLocal />
            </h2>
            <p className="mt-4 max-w-xs leading-relaxed text-leche/85">
              <a
                href={SITE.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-avena"
              >
                {SITE.address}
              </a>
            </p>
            <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-leche/85">
              <a
                href={`tel:${SITE.phone.replace(/[^\d]/g, "")}`}
                className="transition-colors hover:text-avena"
              >
                {SITE.phone}
              </a>
              <a
                href={SITE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-avena"
              >
                {SITE.instagram}
              </a>
            </p>
          </address>
        </div>

        {/* Los legales van aquí, no solo en el registro: quien ya tiene cuenta no
            vuelve a pasar por esa casilla y necesita poder consultarlos. */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-leche/20 pt-6 text-sm text-leche/75">
          <p>
            © {new Date().getFullYear()} SIEMBRA · {SITE.legal}
          </p>
          <nav className="flex gap-6" aria-label="Legal">
            <Link href="/terminos" className="py-1 transition-colors hover:text-avena">
              {es ? "Términos" : "Terms"}
            </Link>
            <Link href="/privacidad" className="py-1 transition-colors hover:text-avena">
              {es ? "Privacidad" : "Privacy"}
            </Link>
          </nav>
        </div>

        <Movimiento>
          <div className="overflow-hidden">
          <Image
            src={BRAND_ASSETS.siembraLogoBeige.src}
            alt=""
            width={1600}
            height={899}
            sizes="100vw"
            className="logo-sube mx-auto -mt-[3%] -mb-[2.5%] h-auto w-full max-w-5xl"
          />
          </div>
        </Movimiento>
      </div>
    </footer>
  );
}