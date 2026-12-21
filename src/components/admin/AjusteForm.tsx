"use client";

import { useState } from "react";

import { useAccion } from "@/components/admin/marco/Avisos";
import { Cajon, CuerpoCajon, PieCajon } from "@/components/admin/ui/Cajon";
import { Formulario, Motivo, Opciones } from "@/components/admin/ui/Formulario";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { formatearDolares, formatearPuntos } from "@/lib/loyalty";

type Respuesta =
  | { ok: true; data: { newBalanceCents?: number; newPointsBalance?: number } }
  | { ok: false; error: { message: string; fieldErrors?: Record<string, string[]> } };

/**
 * Ajuste manual de saldo o puntos.
 *
 * Se elige «Sumar» o «Restar» y se escribe la cantidad tal cual: pedir un número
 * negativo era pedir un error. Antes de guardar se ve cómo va a quedar la cuenta.
 *
 * El importe va en dólares o puntos y se convierte a centavos aquí: pedirle
 * centavos a una persona es una invitación a equivocarse por cien.
 */
export function AjusteForm({
  userId,
  tipo,
  actual,
  onCerrar,
}: {
  userId: string;
  tipo: "wallet" | "puntos";
  /** En centavos o en puntos. */
  actual: number;
  onCerrar: () => void;
}) {
  const { ejecutar, pendiente, error } = useAccion();
  const [signo, setSigno] = useState(1);
  const [escrito, setEscrito] = useState("");

  const esWallet = tipo === "wallet";
  const formato = esWallet ? formatearDolares : (n: number) => `${formatearPuntos(n)} puntos`;
  const numero = Number(escrito.trim().replace(",", "."));
  const valido = escrito.trim() !== "" && Number.isFinite(numero) && numero > 0;
  const cantidad = valido ? Math.round(numero * (esWallet ? 100 : 1)) * signo : 0;
  const queda = actual + cantidad;

  async function guardar(fd: FormData) {
    if (cantidad === 0) return { ok: false, error: "Escribe una cantidad mayor que cero." };
    if (queda < 0) return { ok: false, error: `Solo tiene ${formato(actual)}.` };

    const res = await fetch(
      `/api/admin/users/${userId}/${esWallet ? "wallet-adjustment" : "points-adjustment"}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(esWallet ? { amountCents: cantidad } : { points: cantidad }),
          reason: String(fd.get("motivo") ?? ""),
          reference: String(fd.get("reference") ?? ""),
        }),
      }
    );
    const json = (await res.json()) as Respuesta;
    if (!json.ok) {
      const campos = Object.values(json.error.fieldErrors ?? {}).flat().join(" ");
      return { ok: false, error: campos || json.error.message };
    }
    const nuevo = esWallet ? json.data.newBalanceCents : json.data.newPointsBalance;
    return { ok: true, mensaje: `Listo. Ahora tiene ${formato(nuevo ?? queda)}.` };
  }

  return (
    <Cajon
      titulo={esWallet ? "Cambiar saldo" : "Cambiar puntos"}
      descripcion={`Ahora tiene ${formato(actual)}`}
      onCerrar={onCerrar}
    >
      <Formulario
        className="flex flex-1 flex-col"
        onEnviar={(fd) => ejecutar(() => guardar(fd), onCerrar)}
      >
        <CuerpoCajon>
          <Opciones
            nombre="signo"
            inicial="1"
            onCambio={(v) => setSigno(Number(v))}
            opciones={[
              { valor: "1", texto: "Sumar" },
              { valor: "-1", texto: "Restar" },
            ]}
          />

          <div>
            <label htmlFor="cantidad" className="mb-1.5 block text-sm font-semibold">
              {esWallet ? "¿Cuánto dinero?" : "¿Cuántos puntos?"}
            </label>
            <div className="relative">
              {esWallet && (
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-3xl text-text-muted">
                  $
                </span>
              )}
              <input
                id="cantidad"
                name="cantidad"
                value={escrito}
                onChange={(e) => setEscrito(e.target.value)}
                inputMode={esWallet ? "decimal" : "numeric"}
                autoComplete="off"
                required
                placeholder={esWallet ? "5.00" : "50"}
                className={`h-20 w-full rounded-sm border border-espresso/30 bg-surface pr-4 font-display text-4xl tabular-nums placeholder:text-text-muted/50 focus:border-terracota focus:outline-none ${esWallet ? "pl-11" : "pl-4"}`}
              />
            </div>
            <p aria-live="polite" className={`mt-3 text-lg ${queda < 0 ? "font-semibold text-danger" : ""}`}>
              {!valido ? (
                <span className="text-text-muted">Escribe la cantidad y verás cómo queda.</span>
              ) : queda < 0 ? (
                `No se puede: solo tiene ${formato(actual)}.`
              ) : (
                <>
                  Quedará con <strong>{formato(queda)}</strong>
                </>
              )}
            </p>
          </div>

          <Motivo
            opciones={
              esWallet
                ? ["Compensar un error", "Devolución de una compra", "Regalo de la casa", "Corregir el saldo"]
                : ["Compensar un error", "Compra sin registrar", "Regalo de la casa", "Corregir los puntos"]
            }
          />

          <details>
            <summary className="min-h-11 cursor-pointer py-2 font-semibold text-text-muted">
              Añadir un número de referencia
            </summary>
            <div className="mt-2">
              <Field
                label="Referencia (opcional)"
                name="reference"
                placeholder="Recibo 1234"
                ayuda="Con la misma referencia el ajuste no se aplica dos veces."
              />
            </div>
          </details>
        </CuerpoCajon>
        <PieCajon error={error}>
          <Button type="submit" cargando={pendiente}>
            {signo > 0 ? "Sumar" : "Restar"} {valido && formato(Math.abs(cantidad))}
          </Button>
          <Button type="button" variant="terciario" onClick={onCerrar}>
            Cancelar
          </Button>
        </PieCajon>
      </Formulario>
    </Cajon>
  );
}
