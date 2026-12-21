/** Fechas del panel, siempre en hora de Puerto Rico. */
const formato = (opciones: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("es-PR", { ...opciones, timeZone: "America/Puerto_Rico" });
  // Node escribe «a. m.» con espacio duro y Chrome con uno normal: sin igualarlos,
  // React encuentra dos textos distintos al hidratar y repinta la pantalla.
  return (iso: string | Date) => f.format(new Date(iso)).replace(/[\u00a0\u202f]/g, " ");
};

export const hora = formato({ hour: "numeric", minute: "2-digit" });
export const diaYHora = formato({ day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
export const diaLargo = formato({ weekday: "long", day: "numeric", month: "long" });
export const fechaCompleta = formato({
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** Sin acentos ni mayúsculas, para que «cafe» encuentre «Café». */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

/** La base guarda el nivel en minúscula y sin acento; en pantalla lleva su nombre. */
const NIVEL: Record<string, string> = { semilla: "Semilla", brote: "Brote", raiz: "Raíz", florecer: "Florecer" };
export const nombreNivel = (nivel: string) => NIVEL[nivel.toLowerCase()] ?? nivel;
