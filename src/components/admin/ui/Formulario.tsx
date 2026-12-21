"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import Image from "next/image";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type Campo = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/** Los avisos del navegador salen en el idioma del equipo; aquí, siempre en español. */
function avisoDe(c: Campo): string {
  const v = c.validity;
  if (v.valueMissing) return c.type === "radio" ? "Elige una de estas opciones." : "Falta rellenar esto.";
  if (v.typeMismatch) return "Este correo no está bien escrito.";
  if (v.tooShort) return `Escribe al menos ${(c as HTMLInputElement).minLength} letras.`;
  return "Revisa este dato.";
}

/**
 * Formulario que NO se vacía si algo falla.
 *
 * `<form action={fn}>` de React limpia los campos al terminar, también cuando el
 * servidor contesta con un error: se escribía un evento entero, faltaba la fecha
 * y había que empezar de cero.
 */
export function Formulario({
  onEnviar,
  ...resto
}: { onEnviar: (fd: FormData) => void } & Omit<ComponentProps<"form">, "onSubmit" | "action">) {
  return (
    <form
      {...resto}
      onInvalidCapture={(e) => {
        const campo = e.target as unknown as Campo;
        if (!campo.validity.customError) campo.setCustomValidity(avisoDe(campo));
      }}
      // Al tocar cualquier campo se retira el aviso propio; si no, seguiría contando como error.
      onInputCapture={(e) => {
        for (const c of Array.from(e.currentTarget.elements)) (c as Campo).setCustomValidity?.("");
      }}
      onSubmit={(e) => {
        e.preventDefault();
        onEnviar(new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter));
      }}
    />
  );
}

/** Opciones de un toque, con el aspecto de casillas grandes. */
export function Opciones({
  nombre,
  opciones,
  inicial,
  onCambio,
  requerido,
}: {
  nombre: string;
  opciones: readonly { valor: string; texto: ReactNode }[];
  inicial?: string;
  onCambio?: (valor: string) => void;
  requerido?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {opciones.map((o) => (
        <label
          key={o.valor}
          className="btn-pill relative flex min-h-11 cursor-pointer items-center border-[1.5px] border-espresso/30 bg-surface px-4 text-[0.95rem] font-semibold transition-colors hover:border-espresso has-checked:border-forest has-checked:bg-forest has-checked:text-avena has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-terracota"
        >
          <input
            type="radio"
            name={nombre}
            value={o.valor}
            defaultChecked={o.valor === inicial}
            required={requerido}
            onChange={() => onCambio?.(o.valor)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
          {o.texto}
        </label>
      ))}
    </div>
  );
}

const OTRO = "otro";

/**
 * El porqué de un cambio, de un toque.
 *
 * El servidor exige un motivo y lo guarda en el historial. Escribirlo a mano cada
 * vez acaba en «xxxxxx»; elegirlo de una lista deja uno que se entiende. «Otro»
 * sigue ahí para lo que no encaje.
 */
export function Motivo({
  opciones,
  etiqueta = "¿Por qué?",
  inicial = "",
  error,
}: {
  opciones: readonly string[];
  /** Ya elegida al abrir. Solo donde no hay dinero de por medio. */
  inicial?: string;
  etiqueta?: string;
  error?: string;
}) {
  const [elegido, setElegido] = useState(inicial);

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{etiqueta}</legend>
      <Opciones
        nombre="motivo-elegido"
        requerido
        inicial={inicial}
        onCambio={setElegido}
        opciones={[
          ...opciones.map((o) => ({ valor: o, texto: o })),
          { valor: OTRO, texto: "Otro motivo" },
        ]}
      />
      {elegido === OTRO ? (
        <input
          name="motivo"
          required
          minLength={6}
          maxLength={400}
          autoFocus
          aria-label="Escribe el motivo"
          placeholder="Escríbelo en pocas palabras"
          className="mt-3 min-h-[var(--control-height)] w-full rounded-sm border border-border bg-surface px-4 focus:border-terracota focus:outline-none"
        />
      ) : (
        <input type="hidden" name="motivo" value={elegido} />
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/** Interruptor cuadrado. Dice con palabras en qué estado está, no solo con color. */
export function Interruptor({
  activo,
  onCambio,
  etiqueta,
  textoSi,
  textoNo,
  disabled,
}: {
  activo: boolean;
  onCambio: (activo: boolean) => void;
  /** Para lectores de pantalla: a qué afecta. */
  etiqueta: string;
  textoSi: string;
  textoNo: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      aria-label={etiqueta}
      disabled={disabled}
      onClick={() => onCambio(!activo)}
      className="flex min-h-11 shrink-0 items-center gap-2.5 disabled:opacity-60"
    >
      <span
        aria-hidden
        className={cn(
          "relative h-7 w-12 rounded-[5px] transition-colors duration-200",
          activo ? "bg-forest" : "bg-espresso/25"
        )}
      >
        <span
          className={cn(
            "absolute left-[3px] top-[3px] size-[22px] rounded-[3px] bg-surface transition-transform duration-200",
            activo && "translate-x-5"
          )}
        />
      </span>
      <span
        aria-hidden
        className={cn(
          "min-w-[4.4rem] text-left text-[0.95rem] font-semibold sm:w-[5.6rem]",
          activo ? "text-forest" : "text-danger"
        )}
      >
        {activo ? textoSi : textoNo}
      </span>
    </button>
  );
}

/** Para lo que cuesta deshacer: el primer toque pregunta y el segundo lo hace. */
export function BotonConfirmar({
  children,
  pregunta,
  confirmar,
  onConfirmar,
  cargando,
  className,
}: {
  children: ReactNode;
  pregunta: string;
  confirmar: string;
  onConfirmar: () => void;
  cargando?: boolean;
  className?: string;
}) {
  const [preguntando, setPreguntando] = useState(false);

  if (!preguntando) {
    return (
      <button
        type="button"
        onClick={() => setPreguntando(true)}
        className={cn(
          "inline-flex min-h-11 items-center gap-2 font-semibold text-danger underline-offset-4 hover:underline",
          className
        )}
      >
        {children}
      </button>
    );
  }

  return (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="font-semibold">{pregunta}</span>
      <Button
        type="button"
        size="md"
        cargando={cargando}
        onClick={() => {
          onConfirmar();
          setPreguntando(false);
        }}
      >
        {confirmar}
      </Button>
      <button
        type="button"
        autoFocus
        onClick={() => setPreguntando(false)}
        className="min-h-11 font-semibold underline underline-offset-4"
      >
        No, dejarlo
      </button>
    </span>
  );
}

export type Foto = { clave: string; src: string };

/** Las fotos de la marca, viéndolas. Antes era una lista de nombres de archivo. */
export function SelectorFoto({ fotos, inicial }: { fotos: Foto[]; inicial: string | null }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">Foto</legend>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
        {[{ clave: "", src: "" }, ...fotos].map((f, i) => (
          <label
            key={f.clave}
            className="relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded-sm border-2 border-border bg-surface-muted text-center text-sm has-checked:border-terracota has-checked:outline-2 has-checked:outline-terracota has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-espresso"
          >
            <input
              type="radio"
              name="imagen"
              value={f.clave}
              defaultChecked={f.clave === (inicial ?? "")}
              aria-label={f.clave ? `Foto ${i}` : "Sin foto"}
              className="absolute inset-0 z-10 cursor-pointer opacity-0"
            />
            {f.src ? (
              <Image src={f.src} alt="" fill sizes="110px" className="object-cover" />
            ) : (
              "Sin foto"
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
