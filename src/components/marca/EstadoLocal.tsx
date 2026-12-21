"use client";

import { useSyncExternalStore } from "react";

import { useLang } from "@/lib/i18n";
import { HORARIO, SITE } from "@/lib/site";

const suscribir = (avisar: () => void) => {
  const reloj = setInterval(avisar, 60_000);
  return () => clearInterval(reloj);
};

/** Hora del local, no la de quien mira: un turista en Madrid ve la de Condado. */
const horaEnCondado = () =>
  Number(
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: "America/Puerto_Rico",
    }).format(new Date())
  );

const enServidor = () => -1;

/**
 * «Abierto hasta las 7:00 PM», calculado al momento.
 *
 * El servidor no lo decide: la página es estática y quedaría congelado en la
 * hora del despliegue. Hasta que hidrata se lee el horario completo, que nunca
 * es mentira.
 */
export function EstadoLocal({ className }: { className?: string }) {
  const { lang } = useLang();
  const hora = useSyncExternalStore(suscribir, horaEnCondado, enServidor);
  const es = lang === "es";

  if (hora === -1) return <span className={className}>{SITE.hours}</span>;

  const abierto = hora >= HORARIO.abre && hora < HORARIO.cierra;
  const texto = abierto
    ? es
      ? "Abierto hasta las 7:00 PM"
      : "Open until 7:00 PM"
    : es
      ? "Abrimos a las 10:00 AM"
      : "We open at 10:00 AM";

  return <span className={className}>{texto}</span>;
}