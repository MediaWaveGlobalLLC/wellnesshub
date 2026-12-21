import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Cabecera } from "@/components/admin/ui/Cabecera";
import { Alert, Badge } from "@/components/ui/Surface";
import { Celda, Fila, Tabla } from "@/components/admin/ui/Tabla";
import { TarjetaMetrica } from "@/components/admin/TarjetaMetrica";
import { actorPuede, exigirDuena } from "@/lib/services/admin-service";
import { obtenerSalud, webhooksRecientes } from "@/lib/services/lealtad-admin";
import { formatearPuntos } from "@/lib/loyalty";
import { CardIcon, CheckIcon, LockIcon, QrIcon, RelojIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Estado técnico · Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function fecha(iso: string | null): string {
  if (!iso) return "nunca";
  return new Intl.DateTimeFormat("es-PR", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Puerto_Rico",
  }).format(new Date(iso));
}

const TONO_WEBHOOK: Record<string, "exito" | "aviso" | "peligro" | "neutro"> = {
  processed: "exito",
  processing: "aviso",
  failed: "peligro",
  ignored: "neutro",
};

const NOMBRE_WEBHOOK: Record<string, string> = {
  processed: "Procesado",
  processing: "En proceso",
  failed: "Falló",
  ignored: "Sin efecto",
};

/**
 * /admin/salud — las tres tablas que se llenaban solas y no miraba nadie.
 *
 * `stripe_webhook_events`, `gift_card_redeem_attempts` y `rate_limit_hits` se
 * escriben desde las Fases 2 y 5 y no se leían desde ninguna pantalla. La
 * pregunta que responde esto no es «cuántas filas hay» sino «¿hay algo roto
 * ahora mismo?».
 */
export default async function SaludPage() {
  const actor = await exigirDuena();
  if (!actor) notFound();
  if (!actorPuede(actor, "ver_salud")) notFound();

  const [s, webhooks] = await Promise.all([obtenerSalud(), webhooksRecientes(20)]);

  const hayProblema =
    s.webhooksFallidos > 0 || s.webhooksProcesando > 0 || s.canjesPersonasAtascadas > 0;

  return (
    <>
      <Cabecera
        titulo="Estado técnico"
        descripcion="Si algo de los pagos o los accesos falla, sale aquí."
      />

      {hayProblema ? (
        <Alert tono="error" titulo="Hay algo que revisar">
          <ul className="space-y-2 text-base">
            {s.webhooksFallidos > 0 && (
              <li>
                <strong>
                  {s.webhooksFallidos === 1
                    ? "Un pago no se procesó."
                    : `${s.webhooksFallidos} pagos no se procesaron.`}
                </strong>{" "}
                Puede ser una gift card cobrada y no entregada. Compruébalo en Stripe.
              </li>
            )}
            {s.webhooksProcesando > 0 && (
              <li>
                <strong>
                  {s.webhooksProcesando === 1
                    ? "Un pago se quedó a medias."
                    : `${s.webhooksProcesando} pagos se quedaron a medias.`}
                </strong>{" "}
                Llevan más de cinco minutos sin terminar. Avisa a quien lleva la web.
              </li>
            )}
            {s.canjesPersonasAtascadas > 0 && (
              <li>
                <strong>
                  {s.canjesPersonasAtascadas === 1
                    ? "Una persona no consigue usar su gift card."
                    : `${s.canjesPersonasAtascadas} personas no consiguen usar su gift card.`}
                </strong>{" "}
                Suele ser un código mal copiado. Puedes darle uno nuevo en Gift cards.
              </li>
            )}
          </ul>
        </Alert>
      ) : (
        <p className="flex items-center gap-3 rounded-md bg-forest p-6 font-display text-2xl text-avena">
          <CheckIcon size={28} className="shrink-0" />
          Todo funciona. No tienes que hacer nada.
        </p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TarjetaMetrica
          etiqueta="Pagos recibidos"
          valor={formatearPuntos(s.webhooksTotal)}
          nota={`${s.webhooksFallidos7d} con error esta semana. Último: ${fecha(s.webhookUltimo)}`}
          icono={<CardIcon size={20} />}
        />
        <TarjetaMetrica
          etiqueta="Tiempo por pago"
          valor={s.webhookLatenciaMediaMs === 0 ? "—" : `${(s.webhookLatenciaMediaMs / 1000).toFixed(1)} s`}
          nota="Lo que tarda la web en confirmar un pago. Media de 30 días."
          icono={<RelojIcon size={20} />}
        />
        <TarjetaMetrica
          etiqueta="Códigos mal escritos"
          valor={formatearPuntos(s.canjesFallidos7d)}
          nota={`Esta semana, al usar una gift card. En total, ${formatearPuntos(s.canjesFallidos)} de ${formatearPuntos(s.canjesIntentos)} intentos.`}
          icono={<QrIcon size={20} />}
        />
        <TarjetaMetrica
          etiqueta="Bloqueados ahora"
          valor={formatearPuntos(s.bloqueosActivos)}
          nota={
            s.bloqueosActivos === 0
              ? "Nadie ha fallado demasiadas veces."
              : "Por intentarlo demasiadas veces. Se desbloquean solos."
          }
          icono={<LockIcon size={20} />}
        />
      </div>

      <details className="mt-10">
        <summary className="min-h-12 cursor-pointer py-2 font-display text-2xl">
          Últimos avisos de Stripe ({webhooks.length})
        </summary>
        <p className="mb-5 mt-2 max-w-2xl text-text-muted">
          Para quien lleva la web. Los que fallaron salen primero.
        </p>
        {webhooks.length === 0 ? (
          <p className="text-text-muted">Todavía no ha llegado ninguno.</p>
        ) : (
          <Tabla
            descripcion="Avisos de pago recibidos de Stripe"
            columnas={[
              { clave: "evento", titulo: "Aviso" },
              { clave: "cuando", titulo: "Cuándo", secundaria: true },
              { clave: "estado", titulo: "Estado", numerica: true },
            ]}
          >
            {webhooks.map((w) => (
              <Fila key={w.eventoId}>
                <Celda principal>
                  {w.tipo}
                  <span className="block break-all font-mono text-xs font-normal text-text-muted">{w.eventoId}</span>
                  {w.error && <span className="block font-normal text-danger">{w.error}</span>}
                </Celda>
                <Celda secundaria>{fecha(w.creadoAt)}</Celda>
                <Celda numerica>
                  <Badge tono={TONO_WEBHOOK[w.estado] ?? "neutro"}>{NOMBRE_WEBHOOK[w.estado] ?? w.estado}</Badge>
                </Celda>
              </Fila>
            ))}
          </Tabla>
        )}
      </details>
    </>
  );
}
