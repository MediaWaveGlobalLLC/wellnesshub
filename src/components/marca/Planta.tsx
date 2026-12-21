/**
 * La planta del Club, una por nivel.
 *
 * Los niveles ya se llaman semilla, brote, raíz y florecer: esto los dibuja. La
 * semilla es el grano del isotipo y la flor termina en sus rayos de sol, para
 * que el dibujo empiece y acabe en el logotipo.
 *
 * Los trazos los dibuja GSAP (DrawSVG) con el scroll: ver `Movimiento`.
 */
export type Etapa = "semilla" | "brote" | "raiz" | "florecer";

export const ETAPAS: readonly Etapa[] = ["semilla", "brote", "raiz", "florecer"];

/** Altura del tallo sobre la tierra (y = 200) en cada etapa. */
const PUNTA: Record<Etapa, number> = { semilla: 200, brote: 138, raiz: 92, florecer: 74 };

/** Hojas a cada lado, de abajo arriba. */
const HOJAS: Record<Etapa, { y: number; lado: 1 | -1; t: number }[]> = {
  semilla: [],
  brote: [
    { y: 142, lado: -1, t: 0.8 },
    { y: 142, lado: 1, t: 0.8 },
  ],
  raiz: [
    { y: 164, lado: 1, t: 0.95 },
    { y: 142, lado: -1, t: 1 },
    { y: 116, lado: 1, t: 0.85 },
    { y: 96, lado: -1, t: 0.65 },
  ],
  florecer: [
    { y: 172, lado: -1, t: 1.05 },
    { y: 152, lado: 1, t: 1.1 },
    { y: 128, lado: -1, t: 0.95 },
    { y: 108, lado: 1, t: 0.75 },
  ],
};

function Hoja({ y, lado, t }: { y: number; lado: 1 | -1; t: number }) {
  const x = (n: number) => 80 + lado * n * t;
  const v = (n: number) => y - n * t;
  return (
    <>
      <path
       
        d={`M80 ${y} C ${x(6)} ${v(26)}, ${x(28)} ${v(34)}, ${x(46)} ${v(30)} C ${x(44)} ${v(10)}, ${x(24)} ${v(-4)}, 80 ${y}`}
      />
      <path d={`M80 ${y} C ${x(14)} ${v(10)}, ${x(26)} ${v(20)}, ${x(36)} ${v(25)}`} />
    </>
  );
}

export function Planta({ etapa, className }: { etapa: Etapa; className?: string }) {
  const punta = PUNTA[etapa];
  const conRaices = etapa === "raiz" || etapa === "florecer";

  return (
    <svg
      viewBox="0 0 160 250"
      className={`planta ${className ?? ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="14" y1="200" x2="146" y2="200" />

      {/* El grano, siempre bajo tierra: es el mismo en los cuatro niveles. */}
      <ellipse cx="80" cy="221" rx="9" ry="13" transform="rotate(18 80 221)" />
      <path d="M77 210 C 83 216, 77 226, 83 232" />

      {punta < 200 && (
        <path d={`M80 208 C 78 ${(200 + punta) / 2 + 14}, 83 ${(200 + punta) / 2}, 80 ${punta}`} />
      )}

      {HOJAS[etapa].map((h) => (
        <Hoja key={`${h.y}${h.lado}`} {...h} />
      ))}

      {conRaices && (
        <>
          <path d="M71 226 C 58 228, 52 238, 38 238" />
          <path d="M89 226 C 102 228, 108 238, 122 238" />
          <path d="M76 234 C 74 241, 68 244, 64 248" />
          <path d="M85 234 C 87 241, 92 244, 97 248" />
        </>
      )}

      {etapa === "florecer" && (
        <>
          <path d="M60 72 A 20 20 0 0 1 100 72 Z" />
          {Array.from({ length: 9 }, (_, i) => {
            const a = ((-170 + i * 20) * Math.PI) / 180;
            const p = (r: number) =>
              `${(80 + Math.cos(a) * r).toFixed(2)} ${(68 + Math.sin(a) * r).toFixed(2)}`;
            return <path key={i} d={`M${p(29)} L${p(i % 2 ? 42 : 50)}`} />;
          })}
        </>
      )}
    </svg>
  );
}