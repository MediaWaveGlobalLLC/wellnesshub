import { puede, type Permiso, type Rol } from "@/lib/services/permisos";

/**
 * El menú del panel, agrupado por cuándo se usa — DEC-016.
 *
 * Los nombres son los que usaría quien trabaja en el local, no los de las
 * tablas: «Carta» y no «Catálogo», «Historial» y no «Auditoría». Las
 * direcciones no cambian (`config/route-contracts.json`).
 *
 * Que una sección no se pinte NO es la autorización: cada página vuelve a
 * comprobar el permiso y responde 404.
 */
export type Seccion = {
  href: string;
  texto: string;
  icono: string;
  permiso?: Permiso;
  /** Qué contador de trabajo pendiente lleva al lado. */
  contador?: "pedidos" | "canjes";
};

const GRUPOS: { titulo: string; secciones: Seccion[] }[] = [
  {
    titulo: "Cada día",
    secciones: [
      { href: "/admin", texto: "Inicio", icono: "casa" },
      { href: "/admin/pedidos", texto: "Pedidos", icono: "bag", permiso: "despachar_pedidos", contador: "pedidos" },
      { href: "/admin/catalogo", texto: "Carta", icono: "cup", permiso: "marcar_agotado" },
      { href: "/admin/usuarios", texto: "Clientes", icono: "user", permiso: "ver_usuarios" },
      { href: "/admin/recompensas", texto: "Recompensas", icono: "star", permiso: "ver_recompensas", contador: "canjes" },
      { href: "/admin/eventos", texto: "Eventos", icono: "calendar", permiso: "ver_eventos" },
    ],
  },
  {
    titulo: "El negocio",
    secciones: [
      { href: "/admin/metricas", texto: "Cifras", icono: "grafica", permiso: "ver_negocio" },
      { href: "/admin/visitas", texto: "Visitas a la web", icono: "ojo", permiso: "ver_negocio" },
      { href: "/admin/gift-cards", texto: "Gift cards", icono: "gift", permiso: "ver_gift_cards" },
      { href: "/admin/lealtad", texto: "Puntos y niveles", icono: "leaf", permiso: "ver_lealtad" },
      { href: "/admin/newsletter", texto: "Lista de correo", icono: "mail", permiso: "ver_newsletter" },
    ],
  },
  {
    titulo: "Ajustes",
    secciones: [
      { href: "/admin/equipo", texto: "Equipo", icono: "crown", permiso: "gestionar_admins" },
      { href: "/admin/auditoria", texto: "Historial", icono: "reloj", permiso: "ver_auditoria" },
      { href: "/admin/salud", texto: "Estado técnico", icono: "gear", permiso: "ver_salud" },
    ],
  },
];

export function gruposPara(rol: Rol) {
  return GRUPOS.map((g) => ({
    ...g,
    secciones: g.secciones.filter((s) => !s.permiso || puede(rol, s.permiso)),
  })).filter((g) => g.secciones.length > 0);
}

/** `/admin` solo se marca en la portada: toda ruta del panel empieza igual. */
export function esActiva(href: string, pathname: string): boolean {
  return href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(href + "/");
}
