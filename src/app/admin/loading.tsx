import { Skeleton } from "@/components/ui/Surface";

/**
 * Esqueleto mientras carga una sección del panel. El menú no se mueve: solo se
 * sustituye el contenido.
 */
export default function CargandoAdmin() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Cargando…</span>
      <Skeleton className="h-11 w-56" />
      <Skeleton className="mt-4 h-5 w-80 max-w-full" />
      <div className="mt-9 grid gap-4 lg:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-40 w-full" />
        ))}
      </div>
    </div>
  );
}
