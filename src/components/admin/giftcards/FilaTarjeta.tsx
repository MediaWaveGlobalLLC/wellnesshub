"use client";

import { useState } from "react";

import { useAccion } from "@/components/admin/marco/Avisos";
import { Cajon, CuerpoCajon, PieCajon } from "@/components/admin/ui/Cajon";
import { CampoDinero } from "@/components/admin/ui/Campos";
import { Formulario, Motivo } from "@/components/admin/ui/Formulario";
import { Badge } from "@/components/ui/Surface";
import { Button } from "@/components/ui/Button";
import {
  anularGiftCard,
  reactivarGiftCard,
  recargarGiftCard,
  rotarCodigoGiftCard,
  type Resultado,
  type ResultadoCodigo,
} from "@/lib/admin/acciones";
import { fechaCompleta } from "@/lib/admin/formato";
import { formatearDolares } from "@/lib/loyalty";

type Accion = "anular" | "reactivar" | "rotar" | "recargar";
type Tono = "exito" | "aviso" | "peligro" | "neutro";

export type Tarjeta = {
  id: string | null;
  pedidoId: string;
  estadoPedido: string;
  estadoTarjeta: string | null;
  /** Lo que se emitió y se cobró. No cambia nunca. */
  centavos: number;
  /** Lo que queda por gastar. `null` si el pedido no llegó a emitir tarjeta. */
  saldoCents: number | null;
  formato: string;
  destinatario: string;
  correoDestinatario: string | null;
  compradorEmail: string | null;
  last4: string | null;
  creado: string;
  pagado: string | null;
  canjeadoAt: string | null;
};

/** Un solo estado, el que importa: si se pagó, el de la tarjeta; si no, el del pago. */
const ESTADO: Record<string, [Tono, string]> = {
  active: ["exito", "Activa"],
  // Desde 0019 se gasta por partes: 'redeemed' es quedarse sin saldo.
  redeemed: ["neutro", "Gastada"],
  cancelled: ["peligro", "Anulada"],
  expired: ["peligro", "Caducada"],
  paid: ["exito", "Pagada"],
  pending: ["aviso", "Sin pagar"],
  failed: ["peligro", "Pago fallido"],
  refunded: ["neutro", "Reembolsada"],
};

const TEXTO: Record<Accion, { titulo: string; explica: string; boton: string; motivos: string[] }> = {
  rotar: {
    titulo: "Código nuevo",
    explica: "El código anterior dejará de funcionar. El saldo no cambia.",
    boton: "Generar código",
    motivos: ["Perdió el código", "No le llegó el correo", "El código no funciona"],
  },
  recargar: {
    titulo: "Añadir saldo",
    explica: "Lo pone la casa: no se cobra a nadie. El código sigue siendo el mismo.",
    boton: "Añadir saldo",
    motivos: ["Compensar un error", "Regalo de la casa", "Pagó en el local"],
  },
  anular: {
    titulo: "Anular tarjeta",
    explica: "Nadie podrá usarla mientras esté anulada. Puedes reactivarla después.",
    boton: "Anular",
    motivos: ["Compra devuelta", "Sospecha de fraude", "Se emitió por error"],
  },
  reactivar: {
    titulo: "Reactivar tarjeta",
    explica: "Volverá a funcionar con el mismo código y el mismo saldo.",
    boton: "Reactivar",
    motivos: ["Se anuló por error", "Problema resuelto"],
  },
};

/** Un pedido de gift card, con lo que se puede hacerle. */
export function FilaTarjeta({ tarjeta: t, puedeOperar }: { tarjeta: Tarjeta; puedeOperar: boolean }) {
  const { ejecutar, pendiente, error, limpiar } = useAccion();
  const [abierto, setAbierto] = useState<Accion | null>(null);
  /*
    El código nuevo vive AQUÍ y en ningún otro sitio: en la base solo queda su
    huella. Si se cierra sin copiarlo, la única salida es generar otro.
  */
  const [codigo, setCodigo] = useState<string | null>(null);

  const [tono, nombre] = ESTADO[t.estadoTarjeta ?? t.estadoPedido] ?? ["neutro" as Tono, t.estadoPedido];
  // Recargar una anulada daría saldo a un código que no sirve, y una caducada no
  // se canjea aunque tenga dinero.
  const acciones: Accion[] =
    t.estadoTarjeta === "active"
      ? ["rotar", "recargar", "anular"]
      : t.estadoTarjeta === "redeemed"
        ? ["recargar"]
        : t.estadoTarjeta === "cancelled"
          ? ["reactivar"]
          : [];

  const cerrar = () => {
    setAbierto(null);
    limpiar();
  };

  function enviar(fd: FormData) {
    const datos = { giftCardId: t.id!, reason: String(fd.get("motivo") ?? "") };
    const dolares = Number(String(fd.get("importe") ?? "").trim().replace(",", "."));

    ejecutar<Resultado | ResultadoCodigo>(
      async () => {
        if (abierto === "anular") return anularGiftCard(datos);
        if (abierto === "reactivar") return reactivarGiftCard(datos);
        if (abierto === "rotar") return rotarCodigoGiftCard(datos);
        if (!Number.isFinite(dolares) || dolares <= 0) return { ok: false, error: "Escribe cuánto saldo añadir." };
        return recargarGiftCard({ ...datos, amountCents: Math.round(dolares * 100) });
      },
      (r) => {
        setAbierto(null);
        if (r.ok && "codigo" in r) setCodigo(r.codigo);
      }
    );
  }

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-border py-5">
      <p className="w-28 shrink-0">
        <span className="block font-display text-3xl leading-tight">
          {formatearDolares(t.saldoCents ?? t.centavos)}
        </span>
        {t.saldoCents !== null && t.saldoCents !== t.centavos && (
          <span className="text-sm text-text-muted">de {formatearDolares(t.centavos)}</span>
        )}
      </p>

      <div className="min-w-0 flex-1 basis-56">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-semibold leading-tight">
          Para {t.destinatario}
          <Badge tono={tono}>{nombre}</Badge>
        </p>
        <p className="mt-1 break-words text-text-muted">
          {t.correoDestinatario}
          {t.compradorEmail && t.compradorEmail !== t.correoDestinatario && <> · la compró {t.compradorEmail}</>}
        </p>
        <p className="text-text-muted">
          {fechaCompleta(t.pagado ?? t.creado)} · {t.formato === "digital" ? "digital" : "física"}
          {t.last4 && <> · termina en <strong className="text-espresso">{t.last4}</strong></>}
        </p>
      </div>

      {puedeOperar && t.id && acciones.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-5">
          {acciones.map((a) => (
            <Button
              key={a}
              type="button"
              size="md"
              variant={a === "anular" ? "terciario" : "secundario"}
              className="min-h-11"
              onClick={() => setAbierto(a)}
            >
              {a === "anular" ? "Anular" : a === "reactivar" ? "Reactivar" : TEXTO[a].titulo}
            </Button>
          ))}
        </div>
      )}

      {abierto && (
        <Cajon titulo={TEXTO[abierto].titulo} descripcion={`${formatearDolares(t.saldoCents ?? t.centavos)} para ${t.destinatario}`} onCerrar={cerrar}>
          <Formulario className="flex flex-1 flex-col" onEnviar={enviar}>
            <CuerpoCajon>
              <p className="text-lg">{TEXTO[abierto].explica}</p>
              {abierto === "recargar" && (
                <div className="w-48">
                  <CampoDinero label="¿Cuánto añadir?" name="importe" required placeholder="25.00" />
                </div>
              )}
              <Motivo opciones={TEXTO[abierto].motivos} />
            </CuerpoCajon>
            <PieCajon error={error}>
              <Button type="submit" cargando={pendiente}>
                {TEXTO[abierto].boton}
              </Button>
              <Button type="button" variant="terciario" onClick={cerrar}>
                Cancelar
              </Button>
            </PieCajon>
          </Formulario>
        </Cajon>
      )}

      {codigo && <CodigoUnaVez codigo={codigo} onCerrar={() => setCodigo(null)} />}
    </li>
  );
}

function CodigoUnaVez({ codigo, onCerrar }: { codigo: string; onCerrar: () => void }) {
  const [copiado, setCopiado] = useState(false);

  return (
    <Cajon titulo="Este es el código nuevo" onCerrar={onCerrar}>
      <CuerpoCajon>
        <p className="select-all break-words rounded-sm bg-avena p-6 font-display text-2xl sm:text-3xl">{codigo}</p>
        <p className="text-lg">
          Cópialo y envíaselo ahora. Al cerrar esta ventana <strong>no se puede volver a ver</strong>.
        </p>
      </CuerpoCajon>
      <PieCajon>
        <Button
          type="button"
          onClick={() => navigator.clipboard.writeText(codigo).then(() => setCopiado(true), () => setCopiado(false))}
        >
          {copiado ? "Copiado" : "Copiar código"}
        </Button>
        <Button type="button" variant="terciario" onClick={onCerrar}>
          Ya lo tengo, cerrar
        </Button>
      </PieCajon>
    </Cajon>
  );
}
