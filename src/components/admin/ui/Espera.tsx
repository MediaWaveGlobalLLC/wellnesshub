"use client";

import { useSyncExternalStore } from "react";

import { cn } from "@/lib/cn";

const suscribir = (cb: () => void) => {
  const t = setInterval(cb, 15_000);
  return () => clearInterval(t);
};
const minuto = () => Math.floor(Date.now() / 60_000);

/** Cuánto lleva esperando. A partir de diez minutos se pone en rojo. */
export function Espera({
  desde,
  sobreVerde,
  className,
}: {
  desde: string | null;
  /** Sobre fondo verde el rojo no se lee: lo que tarda se marca invertido. */
  sobreVerde?: boolean;
  className?: string;
}) {
  const ahora = useSyncExternalStore(suscribir, minuto, () => null);
  if (!desde || ahora === null) return null;

  const m = Math.max(0, ahora - Math.floor(new Date(desde).getTime() / 60_000));
  const texto =
    m < 1 ? "ahora mismo" : m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${Math.floor(m / 1440)} d`;

  return (
    <span className={cn(
        "whitespace-nowrap font-semibold tabular-nums",
        sobreVerde
          ? m >= 10 && "rounded-[4px] bg-avena px-2 text-danger"
          : m >= 10
            ? "text-danger"
            : "text-text-muted",
        className
      )}>
      {texto}
    </span>
  );
}
