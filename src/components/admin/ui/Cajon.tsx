"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

import { CerrarIcon } from "@/components/icons";

/**
 * Panel lateral para editar algo sin perder de vista la lista.
 *
 * Es un `<dialog>` del navegador: el foco se queda dentro, Escape cierra y al
 * salir se vuelve al botón que lo abrió, sin una línea de código para ello.
 * Pulsar fuera NO cierra: perder lo escrito por un toque de más no compensa.
 */
export function Cajon({
  titulo,
  descripcion,
  onCerrar,
  children,
}: {
  titulo: ReactNode;
  descripcion?: ReactNode;
  onCerrar: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  // Se monta abierto: quien lo usa lo pinta o no lo pinta.
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        onCerrar();
      }}
      className="cajon"
    >
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-border bg-surface px-5 py-4 sm:px-7">
          <div className="min-w-0 pt-1">
            <h2 id={id} className="font-display text-2xl leading-tight">
              {titulo}
            </h2>
            {descripcion && <p className="mt-1 text-text-muted">{descripcion}</p>}
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-sm transition-colors hover:bg-surface-muted"
          >
            <CerrarIcon size={22} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

/** Cuerpo con aire y, pegado abajo, el botón de guardar siempre a la vista. */
export function CuerpoCajon({ children }: { children: ReactNode }) {
  return <div className="flex-1 space-y-7 px-5 py-6 sm:px-7">{children}</div>;
}

export function PieCajon({ error, children }: { error?: string | null; children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-20 border-t border-border bg-surface px-5 py-4 sm:px-7">
      {error && (
        <p role="alert" className="mb-3 font-semibold text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-5">{children}</div>
    </div>
  );
}
