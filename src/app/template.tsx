import { Movimiento } from "@/components/movimiento/Movimiento";

/**
 * Una plantilla se vuelve a montar en cada navegación —un layout no—: con eso
 * se dispara el fundido entre páginas y GSAP recoge las animaciones de la nueva
 * y suelta las de la anterior.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="pagina-entra">
      <Movimiento>{children}</Movimiento>
    </div>
  );
}
