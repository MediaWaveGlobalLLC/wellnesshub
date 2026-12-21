import "server-only";

import { crearClientePublico } from "@/lib/supabase/publico";
import { supabaseConfigurado } from "@/lib/supabase/env";
import { BRAND_ASSETS, type BrandAsset } from "@/lib/brand-assets.generated";

/**
 * El Club, tal como lo ve quien todavía no tiene cuenta.
 *
 * Los umbrales, los puntos y las recompensas los cambia la dueña desde el
 * panel: aquí se leen, no se copian. Sin sesión, para que `/club` y la portada
 * sigan siendo estáticas.
 *
 * Si la base no responde se devuelven listas vacías y cada página omite esa
 * parte. Inventar un umbral de respaldo sería prometer algo que quizá ya no es.
 */
export type ClubPublico = {
  niveles: { clave: string; etiqueta: string; minimo: number; descripcion: string | null }[];
  reglas: { clave: string; etiqueta: string; puntos: number }[];
  recompensas: {
    id: string;
    nombre: string;
    descripcion: string | null;
    puntos: number;
    imagen: BrandAsset | null;
  }[];
};

const VACIO: ClubPublico = { niveles: [], reglas: [], recompensas: [] };

export async function obtenerClubPublico(): Promise<ClubPublico> {
  if (!supabaseConfigurado()) return VACIO;

  try {
    const db = crearClientePublico();
    const [niveles, reglas, recompensas] = await Promise.all([
      db.from("loyalty_tiers").select("key, label, min_points, description").order("sort_order"),
      db.from("loyalty_rules").select("key, label, points").eq("active", true),
      // La política solo deja ver las activas (`0020`).
      db
        .from("loyalty_rewards")
        .select("id, nombre, descripcion, costo_puntos, imagen_clave")
        .order("costo_puntos"),
    ]);

    return {
      niveles: (niveles.data ?? []).map((n) => ({
        clave: n.key,
        etiqueta: n.label,
        minimo: Number(n.min_points),
        descripcion: n.description,
      })),
      reglas: (reglas.data ?? [])
        .map((r) => ({ clave: r.key, etiqueta: r.label, puntos: Number(r.points) }))
        .sort((a, b) => b.puntos - a.puntos),
      recompensas: (recompensas.data ?? []).map((r) => ({
        id: r.id,
        nombre: r.nombre,
        descripcion: r.descripcion,
        puntos: Number(r.costo_puntos),
        imagen: (BRAND_ASSETS as Record<string, BrandAsset>)[r.imagen_clave ?? ""] ?? null,
      })),
    };
  } catch (e) {
    console.error("[club] no se pudo leer el programa:", e);
    return VACIO;
  }
}
