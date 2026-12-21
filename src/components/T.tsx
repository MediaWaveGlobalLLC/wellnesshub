"use client";

import { useLang } from "@/lib/i18n";

/**
 * Texto en los dos idiomas dentro de un Server Component.
 *
 * La portada y la carta se sirven estáticas y en español; esto deja que el
 * selector de idioma del header las alcance sin convertir la página entera en
 * cliente. Si el JavaScript no carga, se lee en español.
 */
export function T({ es, en }: { es: string; en: string }) {
  const { lang } = useLang();
  return <>{lang === "es" ? es : en}</>;
}