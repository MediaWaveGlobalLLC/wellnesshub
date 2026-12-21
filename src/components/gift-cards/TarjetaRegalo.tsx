import Image from "next/image";

import { LeafIcon } from "@/components/icons";
import { BRAND_ASSETS } from "@/lib/brand-assets.generated";
import { cn } from "@/lib/cn";

/**
 * Arte de la gift card — mockup 03, con el logotipo oficial desde DEC-016.
 *
 * Compuesta en código sobre Forest o Terracota, más el motivo botánico de los
 * empaques. No existe un render de la tarjeta entre los assets entregados; esto
 * es aplicación de marca, no un asset inventado (decisión D13 del plan aprobado).
 */
export function TarjetaRegalo({
  tono = "forest",
  className,
}: {
  tono?: "forest" | "terracota";
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative aspect-[1.6/1] w-full overflow-hidden rounded-lg text-avena shadow-warm",
        tono === "forest" ? "bg-forest" : "bg-terracota",
        className
      )}
    >
      <LeafIcon
        size={300}
        strokeWidth={0.7}
        className="pointer-events-none absolute -right-16 -top-14 opacity-25"
      />
      <LeafIcon
        size={210}
        strokeWidth={0.7}
        className="pointer-events-none absolute -bottom-16 -left-14 rotate-180 opacity-20"
      />
      <Image
        src={BRAND_ASSETS.siembraLogoBeige.src}
        alt=""
        width={1600}
        height={899}
        sizes="24rem"
        className="absolute left-1/2 top-1/2 w-[68%] -translate-x-1/2 -translate-y-1/2"
      />
      <p className="absolute bottom-[7%] right-[6%] text-sm font-semibold">Gift card</p>
    </div>
  );
}
