"use client";

import { useState } from "react";
import Image from "next/image";

import { Ayuda, Cabecera } from "@/components/admin/ui/Cabecera";
import type { Foto } from "@/components/admin/ui/Formulario";
import { Badge } from "@/components/ui/Surface";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/states";
import { CupIcon, LapizIcon, LupaIcon, MasIcon, OrdenarIcon } from "@/components/icons";
import { normalizar } from "@/lib/admin/formato";
import type { CategoriaCatalogo, ProductoCatalogo } from "@/lib/catalogo/tipos";
import { cn } from "@/lib/cn";
import { CajonOrden } from "./CajonOrden";
import { CajonProducto } from "./CajonProducto";
import { CajonSeccion } from "./CajonSeccion";
import { InterruptorProducto } from "./InterruptorProducto";

type Filtro = "carta" | "agotados" | "retirados";
type Abierto =
  | { tipo: "producto"; id: string }
  | { tipo: "nuevo"; categoriaId: string }
  | { tipo: "seccion"; id?: string }
  | { tipo: "ordenar"; id?: string }
  | null;

/**
 * La carta entera en una pantalla — DEC-016.
 *
 * Dos trabajos: decir si hay o no hay (un toque, en la propia lista) y cambiar
 * un producto (un botón «Editar» que lo abre todo junto). Antes cada fila tenía
 * siete controles y cinco formularios distintos.
 */
export function CartaPanel({
  categorias,
  puedeEditar,
  fotos,
}: {
  categorias: CategoriaCatalogo[];
  /** Falso para un empleado: solo verá el interruptor. */
  puedeEditar: boolean;
  fotos: Foto[];
}) {
  const [texto, setTexto] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("carta");
  const [abierto, setAbierto] = useState<Abierto>(null);
  const cerrar = () => setAbierto(null);

  const todos = categorias.flatMap((c) => c.productos);
  const pasa: Record<Filtro, (p: ProductoCatalogo) => boolean> = {
    carta: (p) => !p.archivado,
    agotados: (p) => !p.archivado && !p.disponible,
    retirados: (p) => p.archivado,
  };
  const pestanas: { valor: Filtro; texto: string }[] = [
    { valor: "carta", texto: "En la carta" },
    { valor: "agotados", texto: "Agotados" },
    ...(puedeEditar ? [{ valor: "retirados" as const, texto: "Quitados" }] : []),
  ];

  const busqueda = normalizar(texto);
  const secciones = categorias
    .map((c) => ({
      ...c,
      visibles: c.productos.filter(
        (p) => pasa[filtro](p) && (!busqueda || normalizar(p.nombre).includes(busqueda))
      ),
    }))
    // Una sección vacía solo se enseña a quien puede llenarla.
    .filter((c) => c.visibles.length > 0 || (puedeEditar && filtro === "carta" && !busqueda));

  // Por id y no por copia: tras guardar, el cajón abierto ve los datos nuevos.
  const producto = abierto?.tipo === "producto" ? todos.find((p) => p.id === abierto.id) : undefined;
  const seccion =
    (abierto?.tipo === "seccion" || abierto?.tipo === "ordenar") && abierto.id
      ? categorias.find((c) => c.id === abierto.id)
      : undefined;

  return (
    <>
      <Cabecera
        titulo="Carta"
        descripcion={
          puedeEditar
            ? "Apaga lo que se acabó y vuelve a encenderlo cuando haya. Para precios, fotos o nombres, pulsa Editar."
            : "Apaga lo que se acabó y vuelve a encenderlo cuando haya."
        }
      >
        {puedeEditar && (
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setAbierto({ tipo: "ordenar" })}
              className="inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"
            >
              <OrdenarIcon size={18} />
              Ordenar secciones
            </button>
            <Button type="button" onClick={() => setAbierto({ tipo: "seccion" })}>
              <MasIcon size={18} />
              Nueva sección
            </Button>
          </div>
        )}
      </Cabecera>

      <div className="sticky top-0 z-30 -mx-4 mb-7 flex flex-col gap-3 bg-leche px-4 py-3 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-row lg:px-0">
        <label className="relative flex-1">
          <span className="sr-only">Buscar un producto</span>
          <LupaIcon
            size={20}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <input
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar un producto"
            className="h-[3.25rem] w-full rounded-sm border border-espresso/30 bg-surface pl-12 pr-4 text-lg placeholder:text-text-muted focus:border-terracota focus:outline-none"
          />
        </label>
        <div role="group" aria-label="Qué productos ver" className="flex gap-1 rounded-sm border border-border bg-surface p-1">
          {pestanas.map((p) => (
            <button
              key={p.valor}
              type="button"
              aria-pressed={filtro === p.valor}
              onClick={() => setFiltro(p.valor)}
              className={cn(
                "btn-pill flex min-h-11 flex-auto items-center justify-center gap-1.5 whitespace-nowrap px-1.5 text-[0.95rem] font-semibold transition-colors sm:gap-2 sm:px-4 sm:text-base",
                filtro === p.valor ? "bg-espresso text-surface" : "text-text-muted hover:text-espresso"
              )}
            >
              {p.texto}
              <span className="text-sm tabular-nums">{todos.filter(pasa[p.valor]).length}</span>
            </button>
          ))}
        </div>
      </div>

      {secciones.length === 0 ? (
        <EmptyState
          icono={<CupIcon size={40} className="mx-auto" />}
          titulo={
            busqueda
              ? `Nada con «${texto.trim()}»`
              : filtro === "agotados"
                ? "No hay nada agotado"
                : filtro === "retirados"
                  ? "No has quitado ningún producto"
                  : "La carta está vacía"
          }
          descripcion={
            busqueda
              ? "Prueba con otra palabra o mira en las otras pestañas."
              : filtro === "agotados"
                ? "Todo lo de la carta se puede pedir ahora mismo."
                : filtro === "retirados"
                  ? "Lo que quites de la carta se guarda aquí y se puede devolver."
                  : "Empieza creando una sección."
          }
        />
      ) : (
        <div className="space-y-10">
          {secciones.map((c) => (
            <section key={c.id} aria-labelledby={`seccion-${c.id}`}>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b-2 border-espresso pb-2">
                <h2 id={`seccion-${c.id}`} className="mr-auto font-display text-2xl max-sm:w-full">
                  {c.nombre}
                  {c.estado === "pronto" && (
                    <span className="ml-3 align-middle font-sans"><Badge tono="aviso">Próximamente</Badge></span>
                  )}
                </h2>
                {puedeEditar && filtro === "carta" && !busqueda && (
                  <>
                    {c.visibles.length > 1 && (
                      <BotonSeccion onClick={() => setAbierto({ tipo: "ordenar", id: c.id })}>
                        <OrdenarIcon size={18} />
                        Ordenar
                      </BotonSeccion>
                    )}
                    <BotonSeccion onClick={() => setAbierto({ tipo: "seccion", id: c.id })}>
                      <LapizIcon size={18} />
                      Sección
                    </BotonSeccion>
                    <BotonSeccion onClick={() => setAbierto({ tipo: "nuevo", categoriaId: c.id })}>
                      <MasIcon size={18} />
                      Añadir producto
                    </BotonSeccion>
                  </>
                )}
              </div>

              {c.visibles.length === 0 ? (
                <p className="py-5 text-text-muted">Esta sección está vacía y no se ve en la web.</p>
              ) : (
                <ul>
                  {c.visibles.map((p) => (
                    <Fila
                      key={p.id}
                      producto={p}
                      onEditar={puedeEditar ? () => setAbierto({ tipo: "producto", id: p.id }) : undefined}
                    />
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}

      <Ayuda titulo="Agotado y quitado no son lo mismo">
        <p>
          <strong>Agotado</strong> es para hoy: el producto deja de verse en la web y vuelve en
          cuanto lo enciendas.
        </p>
        <p>
          <strong>Quitado</strong> es hasta nuevo aviso. No se borra: lo encuentras en la pestaña
          «Quitados» y puedes devolverlo cuando quieras.
        </p>
      </Ayuda>

      {producto && <CajonProducto key={producto.id} producto={producto} fotos={fotos} onCerrar={cerrar} />}
      {abierto?.tipo === "nuevo" && (
        <CajonProducto categoriaId={abierto.categoriaId} fotos={fotos} onCerrar={cerrar} />
      )}
      {abierto?.tipo === "seccion" && (
        <CajonSeccion key={abierto.id ?? "nueva"} categoria={seccion} onCerrar={cerrar} />
      )}
      {abierto?.tipo === "ordenar" && (
        <CajonOrden
          key={abierto.id ?? "todas"}
          titulo={seccion ? `Ordenar ${seccion.nombre}` : "Ordenar secciones"}
          tipo={seccion ? "producto" : "categoria"}
          elementos={
            seccion
              ? seccion.productos.filter((p) => !p.archivado).map((p) => ({ id: p.id, nombre: p.nombre }))
              : categorias.map((c) => ({ id: c.id, nombre: c.nombre }))
          }
          // Los quitados van detrás para que nunca choquen con una posición.
          alFinal={seccion?.productos.filter((p) => p.archivado).map((p) => p.id)}
          onCerrar={cerrar}
        />
      )}
    </>
  );
}

function BotonSeccion({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary-hover underline-offset-4 hover:underline"
    >
      {children}
    </button>
  );
}

function Fila({ producto: p, onEditar }: { producto: ProductoCatalogo; onEditar?: () => void }) {
  const apagado = !p.disponible || p.archivado;

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border py-3">
      <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-surface-muted text-text-muted">
        {p.imagen ? (
          <Image src={p.imagen.src} alt="" fill sizes="56px" className={cn("object-cover", apagado && "opacity-45")} />
        ) : (
          <CupIcon size={24} />
        )}
      </span>

      <div className="min-w-0 flex-1 basis-40">
        <p className={cn("text-lg font-semibold leading-tight", apagado && "text-text-muted")}>
          {p.nombre}
          {p.destacado && (
            <span className="ml-2.5 align-middle"><Badge tono="aviso">Destacado</Badge></span>
          )}
        </p>
        <p className="mt-0.5 tabular-nums text-text-muted">
          {p.variantes
            .map((v) => `${v.etiqueta ? `${v.etiqueta} ` : ""}$${(v.precioCents / 100).toFixed(2)}`)
            .join("  ·  ")}
        </p>
      </div>

      <div className="flex w-full items-center justify-between gap-6 pl-[4.5rem] sm:w-auto sm:pl-0">
        {!p.archivado && <InterruptorProducto id={p.id} nombre={p.nombre} disponible={p.disponible} />}
        {onEditar && (
          <Button type="button" size="md" variant="secundario" className="min-h-11" onClick={onEditar} aria-label={`Editar ${p.nombre}`}>
            Editar
          </Button>
        )}
      </div>
    </li>
  );
}
