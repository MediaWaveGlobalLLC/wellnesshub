import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Botón SIEMBRA.
 *
 * · DEC-016: esquina de 4px en todo el sitio, texto en minúscula de frase y un
 *   relleno que sube al pasar el ratón (`.btn-fluido`). Ya no hay
 *   variante de píldora.
 * · `--relleno` es el color que sube; el del texto cambia con `hover:text-*`.
 * · Altura mínima 48px (tokens.controls.buttonMinHeight).
 */
export type ButtonVariant = "primario" | "secundario" | "forest" | "claro" | "terciario";
export type ButtonSize = "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primario: "btn-fluido bg-terracota text-surface [--relleno:var(--color-espresso)]",
  secundario:
    "btn-fluido border-[1.5px] border-espresso/40 text-espresso [--relleno:var(--color-espresso)] hover:border-espresso hover:text-leche",
  forest: "btn-fluido bg-forest text-avena [--relleno:var(--color-olive)] hover:text-surface",
  claro:
    "btn-fluido bg-surface text-espresso [--relleno:var(--color-avena)]",
  terciario: "enlace-vivo",
};

const SIZES: Record<ButtonSize, string> = {
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-[0.95rem]",
};

const BASE =
  "inline-flex items-center justify-center gap-3 font-semibold " +
  "disabled:cursor-not-allowed disabled:opacity-45";

type Estilo = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

/** `className` va al final para que el consumidor pueda ajustar sin perder la base. */
function estilos({ variant = "primario", size = "lg", className }: Estilo) {
  return cn(
    BASE,
    VARIANTS[variant],
    variant === "terciario" ? "text-[0.95rem]" : cn(SIZES[size], "btn-pill"),
    className
  );
}

export function Button({
  children,
  cargando,
  disabled,
  variant,
  size,
  className,
  ...rest
}: Estilo & {
  children: ReactNode;
  /** Muestra estado de proceso y bloquea la interacción. docs/02 lo exige. */
  cargando?: boolean;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">) {
  return (
    <button
      {...rest}
      className={estilos({ variant, size, className })}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
    >
      {cargando ? "Procesando…" : children}
    </button>
  );
}

export function ButtonLink({
  href,
  children,
  variant,
  size,
  className,
}: Estilo & { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={estilos({ variant, size, className })}>
      {children}
    </Link>
  );
}
