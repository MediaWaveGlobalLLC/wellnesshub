"use client";

import { useActionState } from "react";
import { suscribirse, type ResultadoSuscripcion } from "@/lib/newsletter/acciones";

/**
 * Captación de correo del bloque de comunidad — mockup 04.
 *
 * `<form action>` + useActionState: funciona aunque no cargue el JavaScript.
 */
export function NewsletterForm() {
  const [estado, accion, enviando] = useActionState<ResultadoSuscripcion | null, FormData>(
    suscribirse,
    null
  );

  if (estado?.ok) {
    return (
      <p role="status" className="text-lg font-semibold text-surface">
        {estado.mensaje}
      </p>
    );
  }

  return (
    <form action={accion} className="space-y-2" noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Tu correo electrónico
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="Tu email"
          aria-invalid={estado && !estado.ok ? true : undefined}
          aria-describedby={estado && !estado.ok ? "newsletter-error" : undefined}
          className="h-[52px] w-full shrink-0 rounded-sm sm:w-auto sm:flex-1 border border-surface bg-surface px-4 text-espresso placeholder:text-text-muted focus:border-espresso focus:outline-none focus:ring-2 focus:ring-espresso/30"
        />
        <button
          type="submit"
          disabled={enviando}
          className="btn-fluido btn-pill h-[52px] shrink-0 bg-forest px-6 text-[0.95rem] font-semibold text-avena [--relleno:var(--color-espresso)] disabled:opacity-60"
        >
          {enviando ? "Enviando…" : "Suscribirme"}
        </button>
      </div>

      {estado && !estado.ok && (
        <p id="newsletter-error" role="alert" className="text-sm text-surface">
          {estado.mensaje}
        </p>
      )}
    </form>
  );
}
