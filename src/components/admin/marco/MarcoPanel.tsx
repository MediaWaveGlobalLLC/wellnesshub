"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { CerrarIcon, FlechaIcon, ICONS, MenuIcon, type IconName } from "@/components/icons";
import { BotonSalir } from "@/components/perfil/BotonSalir";
import { BRAND_ASSETS } from "@/lib/brand-assets.generated";
import { esActiva, gruposPara, type Seccion } from "@/lib/admin/secciones";
import { ETIQUETA_ROL, type Rol } from "@/lib/services/permisos";
import { cn } from "@/lib/cn";
import { ProveedorAvisos } from "./Avisos";

type Contadores = { pedidos: number; canjes: number };

/**
 * Marco del panel — DEC-016.
 *
 * En escritorio, un menú lateral que no se mueve y marca dónde estás. En
 * teléfono, lo de cada día bajo el pulgar y el resto en «Más». Los contadores
 * dicen dónde hay trabajo sin tener que entrar a mirar.
 */
export function MarcoPanel({
  rol,
  email,
  contadores,
  children,
}: {
  rol: Rol;
  email: string | null;
  contadores: Contadores;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [abierto, setAbierto] = useState(false);
  const grupos = gruposPara(rol);
  const abajo = grupos[0]!.secciones.slice(0, 4);
  const enMas = !abajo.some((s) => esActiva(s.href, pathname));

  const menu = grupos.map((g) => (
    <div key={g.titulo} className="mt-4 first:mt-0">
      <p className="px-3 text-sm text-avena/70">{g.titulo}</p>
      <ul className="mt-1">
        {g.secciones.map((s) => {
          const activa = esActiva(s.href, pathname);
          return (
            <li key={s.href}>
              <Link
                href={s.href}
                onClick={() => setAbierto(false)}
                aria-current={activa ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-[5px] px-3 font-semibold transition-colors lg:min-h-10",
                  activa ? "bg-avena text-forest" : "text-avena hover:bg-avena/10"
                )}
              >
                <Icono nombre={s.icono} />
                <span className="flex-1">{s.texto}</span>
                <Contador seccion={s} contadores={contadores} />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  ));

  const pie = (
    <div className="shrink-0 border-t border-avena/25 pt-2 text-[0.95rem]">
      <Link
        href="/"
        prefetch={false}
        className="flex min-h-11 items-center justify-between rounded-[5px] px-3 font-semibold hover:bg-avena/10"
      >
        Ver la web
        <FlechaIcon size={18} />
      </Link>
      <div className="px-3 pb-1">
        <p className="truncate text-sm text-avena/80">{email}</p>
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-avena/80">{ETIQUETA_ROL[rol]}</span>
          <BotonSalir className="min-h-11 text-sm font-semibold underline underline-offset-4 disabled:opacity-50" />
        </div>
      </div>
    </div>
  );

  return (
    <ProveedorAvisos>
      <div className="min-h-dvh bg-leche text-espresso">
        <a
          href="#contenido"
          className="fixed left-4 top-4 z-[70] -translate-y-20 rounded-sm bg-espresso px-4 py-3 font-semibold text-surface focus:translate-y-0"
        >
          Ir al contenido
        </a>

        <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-forest p-4 text-avena lg:flex">
          <Link href="/admin" aria-label="Inicio del panel" className="mb-4 mt-1 block shrink-0 px-3">
            <Image
              src={BRAND_ASSETS.siembraLogoBeige.src}
              alt="SIEMBRA"
              width={176}
              height={99}
              priority
              className="h-16 w-auto"
            />
          </Link>
          <nav aria-label="Panel" className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-3">
            {menu}
          </nav>
          {pie}
        </aside>

        <div
          id="contenido"
          className="px-4 pb-32 pt-7 sm:px-8 lg:ml-64 lg:px-12 lg:pb-20 lg:pt-11"
        >
          <div className="mx-auto max-w-6xl">{children}</div>
        </div>

        {/* Teléfono: lo de cada día abajo; lo demás, en «Más». */}
        <nav
          aria-label="Panel, accesos del día"
          className="fixed inset-x-0 bottom-0 z-40 bg-forest pb-[env(safe-area-inset-bottom)] text-avena lg:hidden"
        >
          <ul className="grid auto-cols-fr grid-flow-col">
            {abajo.map((s) => {
              const activa = esActiva(s.href, pathname);
              return (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    aria-current={activa ? "page" : undefined}
                    className={cn(
                      "relative flex h-[4.25rem] flex-col items-center justify-center gap-1 text-[0.8rem] font-semibold",
                      activa && "bg-avena text-forest"
                    )}
                  >
                    <Icono nombre={s.icono} />
                    {s.texto}
                    <span className="absolute left-1/2 top-1.5 ml-2">
                      <Contador seccion={s} contadores={contadores} />
                    </span>
                  </Link>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                onClick={() => setAbierto(true)}
                aria-expanded={abierto}
                aria-controls="menu-panel"
                className={cn(
                  "relative flex h-[4.25rem] w-full flex-col items-center justify-center gap-1 text-[0.8rem] font-semibold",
                  enMas && "bg-avena text-forest"
                )}
              >
                <MenuIcon size={22} />
                Más
                {contadores.canjes > 0 && (
                  <span className="absolute left-1/2 top-1.5 ml-2">
                    <Numero n={contadores.canjes} />
                  </span>
                )}
              </button>
            </li>
          </ul>
        </nav>

        {abierto && (
          <div
            id="menu-panel"
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-forest p-5 text-avena lg:hidden"
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="font-display text-2xl">Panel</p>
              <button
                type="button"
                autoFocus
                onClick={() => setAbierto(false)}
                aria-label="Cerrar menú"
                className="flex size-12 items-center justify-center"
              >
                <CerrarIcon size={26} />
              </button>
            </div>
            <nav aria-label="Todas las secciones del panel" className="mb-6 flex-1 text-lg">
              {menu}
            </nav>
            {pie}
          </div>
        )}
      </div>
    </ProveedorAvisos>
  );
}

function Icono({ nombre }: { nombre: string }) {
  const I = ICONS[nombre as IconName];
  return <I size={22} className="shrink-0" />;
}

function Numero({ n }: { n: number }) {
  return (
    <span className="flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-terracota px-1.5 text-[0.8rem] font-bold leading-none tabular-nums text-surface">
      {n > 99 ? "99+" : n}
      <span className="sr-only"> por atender</span>
    </span>
  );
}

function Contador({
  seccion,
  contadores,
}: {
  seccion: Seccion;
  contadores: Contadores;
}) {
  const n = seccion.contador ? contadores[seccion.contador] : 0;
  return n > 0 ? <Numero n={n} /> : null;
}
