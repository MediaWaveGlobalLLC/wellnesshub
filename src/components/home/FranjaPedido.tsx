"use client";

import { useLang } from "@/lib/i18n";
import { ButtonLink } from "@/components/ui/Button";
import { EstadoLocal } from "@/components/marca/EstadoLocal";

/** Franja Forest bajo la cabecera: si está abierto y la puerta al pedido. */
export function FranjaPedido() {
  const es = useLang().lang === "es";

  return (
    <div className="mt-[var(--alto-cabecera)] bg-forest text-avena">
      <div className="mx-auto flex min-h-16 max-w-[90rem] items-center justify-between gap-5 px-5 py-2 sm:justify-center sm:gap-8 sm:px-8">
        <p className="text-[0.95rem] leading-snug sm:text-lg">
          <span className="hidden sm:inline">
            {es ? "Buen día para un matcha." : "Good day for a matcha."}{" "}
          </span>
          <EstadoLocal className="font-semibold" />
        </p>
        <ButtonLink
          href="/pedir"
          variant="claro"
          size="md"
          className="min-h-11 shrink-0 whitespace-nowrap"
        >
          {es ? "Empieza tu pedido" : "Start an order"}
        </ButtonLink>
      </div>
    </div>
  );
}
