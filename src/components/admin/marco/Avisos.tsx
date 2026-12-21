"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

import { CerrarIcon, CheckIcon } from "@/components/icons";

type Aviso = { id: number; tono: "ok" | "error"; texto: string };
type Resultado = { ok: boolean; mensaje?: string; error?: string; campos?: Record<string, string[]> };

const Contexto = createContext<(tono: Aviso["tono"], texto: string) => void>(() => {});

/**
 * Un solo sitio para decir «hecho» o «no se pudo».
 *
 * Antes cada fila llevaba su mensaje debajo, y con la carta larga quedaba fuera
 * de la pantalla: se pulsaba y no parecía pasar nada. Lo que salió bien se va
 * solo; un error se queda hasta que alguien lo cierra.
 */
export function ProveedorAvisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const avisar = useCallback(
    (tono: Aviso["tono"], texto: string) => setAviso({ id: Date.now(), tono, texto }),
    []
  );

  useEffect(() => {
    if (aviso?.tono !== "ok") return;
    const t = setTimeout(() => setAviso(null), 4500);
    return () => clearTimeout(t);
  }, [aviso]);

  return (
    <Contexto.Provider value={avisar}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-24 z-[60] flex justify-center lg:bottom-6 lg:left-64"
      >
        {aviso && (
          <div
            key={aviso.id}
            role={aviso.tono === "error" ? "alert" : "status"}
            className={`aviso-entra pointer-events-auto flex max-w-lg items-center gap-3 rounded-sm px-5 py-3.5 font-semibold shadow-warm ${
              aviso.tono === "error" ? "bg-danger text-surface" : "bg-forest text-avena"
            }`}
          >
            {aviso.tono === "ok" && <CheckIcon size={20} className="shrink-0" />}
            <span>{aviso.texto}</span>
            <button
              type="button"
              onClick={() => setAviso(null)}
              aria-label="Cerrar aviso"
              className="-mr-2 flex size-9 shrink-0 items-center justify-center"
            >
              <CerrarIcon size={18} />
            </button>
          </div>
        )}
      </div>
    </Contexto.Provider>
  );
}

/**
 * Ejecuta una server action, avisa del resultado y refresca los datos.
 *
 * `error` y `campos` quedan disponibles para pintarlos dentro de un formulario:
 * un cajón abierto tapa el aviso de abajo.
 */
export function useAccion() {
  const router = useRouter();
  const avisar = useContext(Contexto);
  const [pendiente, iniciar] = useTransition();
  const [fallo, setFallo] = useState<Resultado | null>(null);

  function ejecutar<R extends Resultado>(fn: () => Promise<R>, alTerminar?: (r: R) => void) {
    setFallo(null);
    iniciar(async () => {
      try {
        const r = await fn();
        if (r.ok) {
          avisar("ok", r.mensaje ?? "Guardado.");
          alTerminar?.(r);
        } else {
          setFallo(r);
          avisar("error", r.error ?? "No se pudo guardar.");
        }
      } catch {
        const texto = "Se cortó la conexión. Comprueba el internet y vuelve a intentarlo.";
        setFallo({ ok: false, error: texto });
        avisar("error", texto);
      }
      router.refresh();
    });
  }

  return {
    ejecutar,
    pendiente,
    error: fallo?.error ?? null,
    campos: fallo?.campos ?? {},
    limpiar: () => setFallo(null),
  };
}
