"use client";

import { useState } from "react";

import { AjusteForm } from "@/components/admin/AjusteForm";
import { Button } from "@/components/ui/Button";
import { StarIcon, WalletIcon } from "@/components/icons";

/** Los dos ajustes, cada uno en su cajón: saldo y puntos no se mezclan. */
export function AccionesCuenta({
  userId,
  saldoCents,
  puntos,
}: {
  userId: string;
  saldoCents: number;
  puntos: number;
}) {
  const [tipo, setTipo] = useState<"wallet" | "puntos" | null>(null);

  return (
    <>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button type="button" variant="secundario" onClick={() => setTipo("wallet")}>
          <WalletIcon size={20} />
          Cambiar saldo
        </Button>
        <Button type="button" variant="secundario" onClick={() => setTipo("puntos")}>
          <StarIcon size={20} />
          Cambiar puntos
        </Button>
      </div>
      {tipo && (
        <AjusteForm
          key={tipo}
          userId={userId}
          tipo={tipo}
          actual={tipo === "wallet" ? saldoCents : puntos}
          onCerrar={() => setTipo(null)}
        />
      )}
    </>
  );
}
