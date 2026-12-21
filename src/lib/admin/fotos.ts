import { BRAND_ASSETS } from "@/lib/brand-assets.generated";

/**
 * Fotos elegibles: solo del manifiesto, y solo producto o fotografía —un logo no
 * ilustra una bebida—. Es la única forma de poner imagen, así que no hay manera
 * de meter una URL suelta en la carta (`docs/01`).
 */
export const FOTOS_DE_MARCA = Object.entries(BRAND_ASSETS)
  .filter(([, a]) => a.group === "producto" || a.group === "fotografia")
  .map(([clave, a]) => ({ clave, src: a.src as string }));
