"use client";

import { useState } from "react";

import { useAccion } from "@/components/admin/marco/Avisos";
import { Cajon, CuerpoCajon, PieCajon } from "@/components/admin/ui/Cajon";
import { CampoDinero } from "@/components/admin/ui/Campos";
import {
  BotonConfirmar,
  Formulario,
  Motivo,
  SelectorFoto,
  type Foto,
} from "@/components/admin/ui/Formulario";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field } from "@/components/ui/Field";
import { MasIcon, PapeleraIcon } from "@/components/icons";
import {
  archivarProducto,
  borrarVariante,
  cambiarFoto,
  cambiarPrecio,
  crearProducto,
  crearVariante,
  editarProducto,
} from "@/lib/catalogo/acciones";
import type { ProductoCatalogo } from "@/lib/catalogo/tipos";

type Resultado = { ok: true; mensaje: string } | { ok: false; error: string };

const texto = (fd: FormData, campo: string) => String(fd.get(campo) ?? "").trim();
/** Lo mismo que valida el servidor, para saber si el precio cambió de verdad. */
const centavos = (v: string) => Math.round(Number(v.replace(",", ".")) * 100);

/**
 * Todo lo de un producto en un sitio, con un solo «Guardar».
 *
 * Por debajo siguen siendo las mismas acciones de siempre, cada una con su
 * entrada en el historial; aquí se llama solo a las de lo que cambió.
 */
export function CajonProducto({
  producto,
  categoriaId,
  fotos,
  onCerrar,
}: {
  /** Ausente al crear; entonces hace falta `categoriaId`. */
  producto?: ProductoCatalogo;
  categoriaId?: string;
  fotos: Foto[];
  onCerrar: () => void;
}) {
  const { ejecutar, pendiente, error } = useAccion();
  const [masTamanos, setMasTamanos] = useState(false);

  async function guardar(fd: FormData): Promise<Resultado> {
    const reason = texto(fd, "motivo");
    const nombre = texto(fd, "nombre");
    const nota = texto(fd, "nota");
    const destacado = fd.get("destacado") === "on";
    const nueva = { etiqueta: texto(fd, "etiqueta-nueva"), precioCents: texto(fd, "precio-nuevo") };

    if (!producto) {
      return crearProducto({
        categoriaId,
        nombre,
        nota,
        destacado,
        variantes: [
          { etiqueta: texto(fd, "etiqueta-1") || undefined, precioCents: texto(fd, "precio-1") },
          ...(nueva.precioCents
            ? [{ etiqueta: nueva.etiqueta || undefined, precioCents: nueva.precioCents }]
            : []),
        ],
        reason: "Producto nuevo en la carta",
      });
    }

    const pasos: (() => Promise<Resultado>)[] = [];
    if (nombre !== producto.nombre || nota !== (producto.nota ?? "") || destacado !== producto.destacado) {
      pasos.push(() => editarProducto({ productoId: producto.id, nombre, nota, destacado, reason }));
    }
    for (const v of producto.variantes) {
      const escrito = texto(fd, `precio-${v.id}`);
      if (centavos(escrito) !== v.precioCents) {
        pasos.push(() => cambiarPrecio({ varianteId: v.id, precioCents: escrito, reason }));
      }
    }
    const imagenClave = texto(fd, "imagen");
    if (imagenClave !== (producto.imagenClave ?? "")) {
      pasos.push(() => cambiarFoto({ productoId: producto.id, imagenClave, reason }));
    }
    if (nueva.precioCents) {
      pasos.push(() => crearVariante({ productoId: producto.id, ...nueva, reason }));
    }

    if (pasos.length === 0) return { ok: false, error: "No has cambiado nada todavía." };
    // De uno en uno: si algo falla se para ahí, y lo ya guardado se queda guardado.
    for (const paso of pasos) {
      const r = await paso();
      if (!r.ok) return r;
    }
    return { ok: true, mensaje: `${nombre} se guardó.` };
  }

  return (
    <Cajon titulo={producto ? producto.nombre : "Producto nuevo"} onCerrar={onCerrar}>
      <Formulario
        className="flex flex-1 flex-col"
        onEnviar={(fd) => ejecutar(() => guardar(fd), onCerrar)}
      >
        <CuerpoCajon>
          {!producto && (
            <Field label="Nombre" name="nombre" required minLength={2} maxLength={80} placeholder="Matcha clásico" autoFocus />
          )}

          <fieldset>
            <legend className="mb-3 font-display text-xl">Precio</legend>
            <div className="space-y-3">
              {producto ? (
                producto.variantes.map((v) => (
                  <div key={v.id} className="flex flex-wrap items-end gap-x-5 gap-y-1">
                    <div className="w-40">
                      <CampoDinero
                        label={v.etiqueta ?? "Precio"}
                        name={`precio-${v.id}`}
                        defaultValue={v.precioCents}
                        required
                      />
                    </div>
                    {/* Sin ningún tamaño el producto se queda sin precio. */}
                    {producto.variantes.length > 1 && (
                      <BotonConfirmar
                        pregunta={`¿Borrar ${v.etiqueta ?? "este tamaño"}?`}
                        confirmar="Sí, borrar"
                        cargando={pendiente}
                        className="mb-1"
                        onConfirmar={() =>
                          ejecutar(() =>
                            borrarVariante({
                              varianteId: v.id,
                              reason: `Se retira el tamaño ${v.etiqueta ?? "único"} de ${producto.nombre}`,
                            })
                          )
                        }
                      >
                        <PapeleraIcon size={18} />
                        Borrar
                      </BotonConfirmar>
                    )}
                  </div>
                ))
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Tamaño (opcional)" name="etiqueta-1" maxLength={20} placeholder="12 oz" />
                  <CampoDinero label="Precio" name="precio-1" required placeholder="4.25" />
                </div>
              )}

              {masTamanos ? (
                <div className="grid grid-cols-2 gap-3 rounded-sm bg-surface-muted p-4">
                  <Field label="Otro tamaño" name="etiqueta-nueva" maxLength={20} placeholder="16 oz" />
                  <CampoDinero label="Su precio" name="precio-nuevo" placeholder="4.75" />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setMasTamanos(true)}
                  className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary-hover underline-offset-4 hover:underline"
                >
                  <MasIcon size={18} />
                  Añadir otro tamaño
                </button>
              )}
            </div>
          </fieldset>

          <div className="space-y-4">
            {producto && (
              <Field label="Nombre" name="nombre" required minLength={2} maxLength={80} defaultValue={producto.nombre} />
            )}
            <Field
              label="Descripción corta (opcional)"
              name="nota"
              maxLength={120}
              defaultValue={producto?.nota ?? ""}
              placeholder="Suave, cremoso y energizante"
            />
            <Checkbox name="destacado" defaultChecked={producto?.destacado} label="Destacarlo en la carta" />
          </div>

          {producto ? (
            <>
              <SelectorFoto fotos={fotos} inicial={producto.imagenClave} />
              <Motivo
                etiqueta="¿Por qué lo cambias?"
                inicial="Poner la carta al día"
                opciones={["Poner la carta al día", "Cambio de precio", "Corregir un error", "Promoción"]}
              />
              <div className="border-t border-border pt-4">
                {producto.archivado ? (
                  <Button
                    type="button"
                    variant="secundario"
                    cargando={pendiente}
                    onClick={() =>
                      ejecutar(
                        () =>
                          archivarProducto({
                            productoId: producto.id,
                            archivar: false,
                            reason: `${producto.nombre} vuelve a la carta`,
                          }),
                        onCerrar
                      )
                    }
                  >
                    Devolver a la carta
                  </Button>
                ) : (
                  <BotonConfirmar
                    pregunta="Dejará de verse en la web."
                    confirmar="Quitar"
                    cargando={pendiente}
                    onConfirmar={() =>
                      ejecutar(
                        () =>
                          archivarProducto({
                            productoId: producto.id,
                            archivar: true,
                            reason: `${producto.nombre} se quita de la carta`,
                          }),
                        onCerrar
                      )
                    }
                  >
                    <PapeleraIcon size={18} />
                    Quitar de la carta
                  </BotonConfirmar>
                )}
              </div>
            </>
          ) : (
            <p className="text-text-muted">
              Se publica al crearlo. La foto se elige después, desde «Editar».
            </p>
          )}
        </CuerpoCajon>

        <PieCajon error={error}>
          <Button type="submit" cargando={pendiente}>
            {producto ? "Guardar cambios" : "Crear producto"}
          </Button>
          <Button type="button" variant="terciario" onClick={onCerrar}>
            Cancelar
          </Button>
        </PieCajon>
      </Formulario>
    </Cajon>
  );
}
