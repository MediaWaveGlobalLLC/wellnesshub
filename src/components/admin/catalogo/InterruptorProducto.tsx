"use client";

import { useAccion } from "@/components/admin/marco/Avisos";
import { Interruptor } from "@/components/admin/ui/Formulario";
import { cambiarDisponibilidad } from "@/lib/catalogo/acciones";

/**
 * Hay o se acabó, de un toque.
 *
 * Es la tarea que más se repite en el mostrador. El motivo que pide el servidor
 * sale solo: al apagar es «Se acabó hoy», que es el caso de casi siempre.
 */
export function InterruptorProducto({
  id,
  nombre,
  disponible,
}: {
  id: string;
  nombre: string;
  disponible: boolean;
}) {
  const { ejecutar, pendiente } = useAccion();

  return (
    <Interruptor
      // Se mueve al tocarlo, sin esperar al servidor; si falla, vuelve solo.
      activo={pendiente ? !disponible : disponible}
      etiqueta={`${nombre}: disponible`}
      textoSi="Hay"
      textoNo="Agotado"
      disabled={pendiente}
      onCambio={(hay) =>
        ejecutar(() =>
          cambiarDisponibilidad({
            productoId: id,
            disponible: hay,
            reason: hay ? "Vuelve a estar disponible" : "Se acabó hoy",
          })
        )
      }
    />
  );
}
