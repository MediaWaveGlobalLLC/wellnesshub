import type { ReactNode } from "react";
import Link from "next/link";

import { ChevronIcon, LupaIcon } from "@/components/icons";

/** Título de cada pantalla: qué es, en una frase, y su acción principal. */
export function Cabecera({
  titulo,
  descripcion,
  volver,
  children,
}: {
  titulo: ReactNode;
  descripcion?: ReactNode;
  volver?: { href: string; texto: string };
  /** Acción principal, a la derecha. */
  children?: ReactNode;
}) {
  return (
    <header className="mb-7">
      {volver && (
        <Link
          href={volver.href}
          className="-ml-1 mb-3 inline-flex min-h-11 items-center gap-1 font-semibold text-primary-hover"
        >
          <ChevronIcon size={18} className="rotate-90" />
          {volver.texto}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0 flex-1 basis-72">
          <h1 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] leading-none tracking-[-0.025em]">
            {titulo}
          </h1>
          {descripcion && <p className="mt-3 max-w-2xl text-text-muted">{descripcion}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}

/**
 * Explicación que se abre si hace falta.
 *
 * Las reglas del negocio siguen escritas, pero ya no hay que pasar por encima de
 * tres párrafos cada vez que se entra a marcar un pedido.
 */
export function Ayuda({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <details className="group mt-10 border-t border-border pt-1">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 font-semibold text-text-muted transition-colors hover:text-espresso [&::-webkit-details-marker]:hidden">
        <ChevronIcon size={18} className="transition-transform group-open:rotate-180" />
        {titulo}
      </summary>
      <div className="max-w-2xl space-y-3 pb-3 pl-7 leading-relaxed text-text-muted">{children}</div>
    </details>
  );
}

/** Buscador por GET: la búsqueda queda en la dirección y «atrás» funciona. */
export function Buscador({
  accion,
  etiqueta,
  placeholder,
  valor,
  autoFocus,
}: {
  accion: string;
  etiqueta: string;
  placeholder: string;
  valor?: string;
  autoFocus?: boolean;
}) {
  return (
    <form action={accion} method="get" role="search" className="flex gap-2">
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">{etiqueta}</span>
        <LupaIcon
          size={20}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
        />
        <input
          name="q"
          type="search"
          defaultValue={valor}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className="h-14 w-full rounded-sm border border-espresso/30 bg-surface pl-12 pr-4 text-lg text-espresso placeholder:text-text-muted focus:border-terracota focus:outline-none"
        />
      </label>
      <button
        type="submit"
        className="btn-pill h-14 shrink-0 bg-terracota px-6 font-semibold text-surface transition-colors hover:bg-primary-hover"
      >
        Buscar
      </button>
    </form>
  );
}

/** Sección con su título y una raya. Sin caja: el aire ya separa. */
export function Bloque({
  titulo,
  total,
  descripcion,
  children,
}: {
  titulo: string;
  total?: number;
  descripcion?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-12 first-of-type:mt-0">
      <h2 className="flex items-baseline gap-3 border-b-2 border-espresso pb-2.5 font-display text-2xl">
        {titulo}
        {total !== undefined && <span className="tabular-nums text-text-muted">{total}</span>}
      </h2>
      {descripcion && <p className="mt-3 max-w-2xl text-text-muted">{descripcion}</p>}
      {children}
    </section>
  );
}
