"use client";

import { useState } from "react";

import { useAccion } from "@/components/admin/marco/Avisos";
import { Cajon, CuerpoCajon, PieCajon } from "@/components/admin/ui/Cajon";
import { Button } from "@/components/ui/Button";
import { ChevronIcon } from "@/components/icons";
import { reordenar } from "@/lib/catalogo/acciones";

/**
 * Cambiar el orden y guardarlo de una vez.
 *
 * Antes cada flecha era una escritura en la base: subir algo seis puestos eran
 * seis guardados y seis esperas.
 */
export function CajonOrden({
  titulo,
  tipo,
  elementos,
  alFinal = [],
  onCerrar,
}: {
  titulo: string;
  tipo: "producto" | "categoria";
  elementos: { id: string; nombre: string }[];
  alFinal?: string[];
  onCerrar: () => void;
}) {
  const { ejecutar, pendiente, error } = useAccion();
  const [lista, setLista] = useState(elementos);

  function mover(i: number, a: number) {
    const nueva = [...lista];
    [nueva[i], nueva[a]] = [nueva[a]!, nueva[i]!];
    setLista(nueva);
  }

  return (
    <Cajon titulo={titulo} descripcion="Así se verá en la web, de arriba a abajo." onCerrar={onCerrar}>
      <CuerpoCajon>
        <ol>
          {lista.map((el, i) => (
            <li key={el.id} className="flex items-center gap-3 border-b border-border py-1.5">
              <span className="w-7 tabular-nums text-text-muted">{i + 1}</span>
              <span className="min-w-0 flex-1 text-lg font-semibold">{el.nombre}</span>
              <button
                type="button"
                onClick={() => mover(i, i - 1)}
                disabled={i === 0}
                aria-label={`Subir ${el.nombre}`}
                className="flex size-12 items-center justify-center rounded-sm transition-colors hover:bg-surface-muted disabled:opacity-25"
              >
                <ChevronIcon size={24} className="rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => mover(i, i + 1)}
                disabled={i === lista.length - 1}
                aria-label={`Bajar ${el.nombre}`}
                className="flex size-12 items-center justify-center rounded-sm transition-colors hover:bg-surface-muted disabled:opacity-25"
              >
                <ChevronIcon size={24} />
              </button>
            </li>
          ))}
        </ol>
      </CuerpoCajon>
      <PieCajon error={error}>
        <Button
          type="button"
          cargando={pendiente}
          onClick={() =>
            ejecutar(
              () =>
                reordenar({
                  tipo,
                  ids: [...lista.map((x) => x.id), ...alFinal],
                  reason: tipo === "producto" ? titulo : "Ordenar las secciones de la carta",
                }),
              onCerrar
            )
          }
        >
          Guardar orden
        </Button>
        <Button type="button" variant="terciario" onClick={onCerrar}>
          Cancelar
        </Button>
      </PieCajon>
    </Cajon>
  );
}
