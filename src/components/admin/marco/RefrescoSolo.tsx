"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * La cola se pone al día sola.
 *
 * Una pantalla de pedidos que hay que recargar a mano es un pedido que nadie ve.
 * Con la pestaña escondida no se pregunta nada; al volver, se pregunta en el acto.
 */
export function RefrescoSolo({ segundos = 20 }: { segundos?: number }) {
  const router = useRouter();

  useEffect(() => {
    const mirar = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const reloj = setInterval(mirar, segundos * 1000);
    document.addEventListener("visibilitychange", mirar);
    return () => {
      clearInterval(reloj);
      document.removeEventListener("visibilitychange", mirar);
    };
  }, [router, segundos]);

  return null;
}
