import Image from "next/image";

import { BRAND_ASSETS } from "@/lib/brand-assets.generated";
import { SITE } from "@/lib/site";

/**
 * Puerto Rico hecho de granos, con el local señalado en la costa norte.
 *
 * Sustituye al mapa de Google incrustado, que en producción salía en blanco: la
 * CSP del sitio lleva `frame-src 'none'`. Abrir ese permiso debilitaría las
 * páginas de pago por un mapa que el teléfono ya abre mejor en su propia app,
 * así que toda la isla es el enlace.
 */
export function MapaIsla({ etiqueta }: { etiqueta: string }) {
  return (
    <a
      href={SITE.mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative block"
      aria-label={etiqueta}
    >
      {/* El archivo trae la isla en una franja de un lienzo 4:3: se recorta. */}
      <span className="relative block aspect-[1513/405] overflow-hidden">
        <Image
          src={BRAND_ASSETS.puertoRicoCoffeeBeans.src}
          alt=""
          width={1600}
          height={1195}
          sizes="(max-width: 1024px) 96vw, 80rem"
          className="absolute left-[-3%] top-[-103%] w-[105.75%] max-w-none"
        />
      </span>
      {/* San Juan: extremo noreste de la costa norte. */}
      <span className="absolute left-[68.5%] top-[9%] block -translate-x-1/2 -translate-y-full transition-transform duration-500 group-hover:-translate-y-[112%]">
        <span className="btn-pill flex min-h-0 items-center whitespace-nowrap bg-terracota px-4 py-2 text-sm font-semibold text-surface sm:text-base">
          SIEMBRA, Condado
        </span>
        <span aria-hidden className="mx-auto block h-7 w-0.5 bg-terracota sm:h-10" />
      </span>
      <span
        aria-hidden
        className="dot-circle absolute left-[68.5%] top-[9%] block size-4 -translate-x-1/2 -translate-y-1/2 border-2 border-surface bg-terracota"
      />
    </a>
  );
}
