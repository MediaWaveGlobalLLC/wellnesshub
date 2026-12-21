import { BRAND_ASSETS, type BrandAsset } from "@/lib/brand-assets.generated";
import type { CategoriaCatalogo, Mundo } from "@/lib/catalogo/tipos";

/**
 * Color y recorte de cada sección de la carta (DEC-016).
 *
 * Va por `mundo` y se afina por `slug`: la dueña crea categorías desde el panel,
 * y una nueva tiene que salir vestida sin tocar código.
 *
 * `recorte: null` es deliberado. No hay foto oficial de las bebidas de piel, y
 * ponerles la de un matcha anunciaría una bebida que no es: llevan el sol del
 * isotipo.
 */
export type EstiloSeccion = { fondo: string; recorte: BrandAsset | null };

const POR_MUNDO: Record<Mundo, EstiloSeccion> = {
  matcha: { fondo: "bg-teatree text-forest", recorte: BRAND_ASSETS.icedMatchaCup },
  cafe: { fondo: "bg-avena text-espresso", recorte: BRAND_ASSETS.hotCoffeeCup },
  piel: { fondo: "bg-terracota text-surface", recorte: null },
  comida: { fondo: "bg-mustard text-espresso", recorte: BRAND_ASSETS.terracottaCoffeeMug },
};

const POR_SLUG: Record<string, EstiloSeccion> = {
  sandwiches: { fondo: "bg-forest text-avena", recorte: BRAND_ASSETS.bagOlive },
  frios: { fondo: "bg-espresso text-avena", recorte: null },
};

export function estiloDe({ slug, mundo }: Pick<CategoriaCatalogo, "slug" | "mundo">) {
  return POR_SLUG[slug] ?? POR_MUNDO[mundo];
}
