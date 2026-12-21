import { formatearDolares, formatearPuntos } from "@/lib/loyalty";
import { fechaCompleta } from "./formato";

/**
 * Las claves de `audit_logs`, en español.
 *
 * Todo lo que escriben las migraciones está aquí. Una acción nueva que se quede
 * fuera sale con su clave y se nota: `nombreAccion` no la esconde.
 */
export const ACCION: Record<string, string> = {
  wallet_adjustment: "Cambio de saldo",
  points_adjustment: "Cambio de puntos",
  lealtad_regla_aplicada: "Puntos dados en el local",
  pedido_pagado: "Pedido pagado",
  pedido_avanzado: "Pedido atendido",
  recompensa_canjeada: "Recompensa pedida",
  recompensa_entregada: "Recompensa entregada",
  recompensa_creada: "Recompensa nueva",
  recompensa_editada: "Recompensa editada",
  cafe_bienvenida_otorgado: "Café de bienvenida",
  recarga_confirmada: "Recarga de saldo",
  gift_card_issued: "Gift card vendida",
  gift_card_redeemed: "Gift card usada",
  gift_card_anulada: "Gift card anulada",
  gift_card_reactivada: "Gift card reactivada",
  gift_card_codigo_rotado: "Gift card con código nuevo",
  gift_card_recargada: "Saldo añadido a gift card",
  menu_precio: "Precio cambiado",
  menu_disponibilidad: "Agotado o disponible",
  menu_producto_creado: "Producto nuevo",
  menu_producto_editado: "Producto editado",
  menu_producto_foto: "Foto cambiada",
  menu_producto_archivado: "Producto quitado de la carta",
  menu_producto_restaurado: "Producto devuelto a la carta",
  menu_variante_creada: "Tamaño añadido",
  menu_variante_borrada: "Tamaño borrado",
  menu_reordenado: "Carta reordenada",
  menu_categoria_creada: "Sección nueva",
  menu_categoria_editada: "Sección editada",
  menu_categoria_borrada: "Sección borrada",
  evento_creado: "Evento nuevo",
  evento_editado: "Evento editado",
  evento_publicado: "Evento publicado",
  evento_despublicado: "Evento ocultado",
  evento_borrado: "Evento borrado",
  asistencia_marcada: "Lista pasada",
  lealtad_regla_editada: "Regla de puntos editada",
  lealtad_nivel_editado: "Nivel editado",
  admin_concedido: "Acceso dado",
  admin_rol_cambiado: "Rol cambiado",
  admin_revocado: "Acceso quitado",
};

const dinero = (v: unknown) => formatearDolares(Number(v));
const numero = (v: unknown) => formatearPuntos(Number(v));
const cuando = (v: unknown) => fechaCompleta(String(v));
const tal = (v: unknown) => VALOR[String(v)] ?? String(v);

const VALOR: Record<string, string> = {
  true: "sí",
  false: "no",
  null: "ninguno",
  hoy: "en la carta",
  pronto: "próximamente",
  pagado: "pagado",
  preparando: "preparando",
  entregado: "entregado",
  pendiente: "por entregar",
  confirmada: "apuntada",
  asistio: "llegó",
  ausente: "no vino",
  active: "activa",
  redeemed: "gastada",
  cancelled: "anulada",
  wallet: "saldo",
  stripe: "tarjeta",
  duena: "dueña",
};

/**
 * Lo que se enseña del antes y el después. Lo que no está aquí son
 * identificadores internos: a quien revisa un cambio no le dicen nada.
 */
const CAMPO: Record<string, [string, (v: unknown) => string]> = {
  balance_cents: ["Saldo", dinero],
  balance_after: ["Saldo", dinero],
  saldo_despues: ["Saldo", dinero],
  card_balance_after: ["Queda en la tarjeta", dinero],
  amount_cents: ["Importe", dinero],
  total_cents: ["Total", dinero],
  precio_cents: ["Precio", dinero],
  points_balance: ["Puntos", numero],
  puntos_despues: ["Puntos", numero],
  points: ["Puntos", numero],
  puntos: ["Puntos", numero],
  costo_puntos: ["Cuesta", (v) => `${numero(v)} pts`],
  min_points: ["Desde", (v) => `${numero(v)} pts`],
  nombre: ["Nombre", tal],
  title: ["Nombre", tal],
  label: ["Nombre", tal],
  nota: ["Descripción", tal],
  description: ["Descripción", tal],
  etiqueta: ["Tamaño", tal],
  disponible: ["Disponible", tal],
  destacado: ["Destacado", tal],
  activa: ["Visible", tal],
  active: ["Encendida", tal],
  published: ["Publicado", tal],
  status: ["Estado", tal],
  estado: ["Estado", tal],
  existencias: ["Quedan", (v) => (v === null ? "sin límite" : numero(v))],
  starts_at: ["Empieza", cuando],
  ends_at: ["Termina", (v) => (v === null ? "sin hora" : cuando(v))],
  location: ["Lugar", tal],
  capacity: ["Sitios", (v) => (v === null ? "sin límite" : numero(v))],
  metodo: ["Pagó con", tal],
  rol: ["Rol", tal],
  last4: ["Termina en", tal],
};

export type Cambio = { campo: string; antes?: string; despues?: string };

/** Solo lo que de verdad cambió, campo por campo. */
export function cambios(
  antes: Record<string, unknown> | null,
  despues: Record<string, unknown> | null
): Cambio[] {
  const claves = new Set([...Object.keys(antes ?? {}), ...Object.keys(despues ?? {})]);
  const lista: Cambio[] = [];
  for (const k of claves) {
    const campo = CAMPO[k];
    if (!campo) continue;
    const [nombre, formato] = campo;
    const a = antes && k in antes ? formato(antes[k]) : undefined;
    const d = despues && k in despues ? formato(despues[k]) : undefined;
    // El nombre se dice aunque no cambie: sin él no se sabe a qué se refiere.
    if (a === d) {
      if (nombre === "Nombre") lista.unshift({ campo: nombre, despues: d });
      continue;
    }
    lista.push({ campo: nombre, antes: a, despues: d });
  }
  return lista;
}
