"use client";

import { useAccion } from "@/components/admin/marco/Avisos";
import { Cajon, CuerpoCajon, PieCajon } from "@/components/admin/ui/Cajon";
import { BotonConfirmar, Formulario, Opciones } from "@/components/admin/ui/Formulario";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { PapeleraIcon } from "@/components/icons";
import { borrarCategoria, crearCategoria, editarCategoria } from "@/lib/catalogo/acciones";
import type { CategoriaCatalogo } from "@/lib/catalogo/tipos";

/** Alta y edición de una sección de la carta. */
export function CajonSeccion({
  categoria,
  onCerrar,
}: {
  /** Ausente al crear. */
  categoria?: CategoriaCatalogo;
  onCerrar: () => void;
}) {
  const { ejecutar, pendiente, error } = useAccion();

  return (
    <Cajon titulo={categoria ? categoria.nombre : "Nueva sección"} onCerrar={onCerrar}>
      <Formulario
        className="flex flex-1 flex-col"
        onEnviar={(fd) => {
          const datos = {
            nombreEs: String(fd.get("nombre") ?? ""),
            nombreEn: String(fd.get("nombreEn") ?? ""),
            mundo: String(fd.get("mundo") ?? "cafe"),
            estado: String(fd.get("estado") ?? "hoy"),
            etiquetaTamanos: String(fd.get("etiqueta") ?? ""),
          };
          ejecutar(
            () =>
              categoria
                ? editarCategoria({
                    categoriaId: categoria.id,
                    ...datos,
                    reason: `Se edita la sección ${datos.nombreEs}`,
                  })
                : crearCategoria({ ...datos, reason: "Sección nueva en la carta" }),
            onCerrar
          );
        }}
      >
        <CuerpoCajon>
          <Field
            label="Nombre"
            name="nombre"
            required
            minLength={2}
            maxLength={60}
            defaultValue={categoria?.nombre ?? ""}
            placeholder="Barra de matcha"
          />
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Qué se vende aquí</legend>
            <Opciones
              nombre="mundo"
              inicial={categoria?.mundo ?? "cafe"}
              opciones={[
                { valor: "cafe", texto: "Café" },
                { valor: "matcha", texto: "Matcha" },
                { valor: "comida", texto: "Comida" },
                { valor: "piel", texto: "Piel" },
              ]}
            />
            <p className="mt-2 text-text-muted">Decide el color de la sección en la web.</p>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Estado</legend>
            <Opciones
              nombre="estado"
              inicial={categoria?.estado ?? "hoy"}
              opciones={[
                { valor: "hoy", texto: "En la carta" },
                { valor: "pronto", texto: "Próximamente" },
              ]}
            />
          </fieldset>
          <Field
            label="Texto junto al título (opcional)"
            name="etiqueta"
            maxLength={24}
            defaultValue={categoria?.etiquetaTamanos ?? ""}
            placeholder="16 oz"
          />
          <Field
            label="Nombre en inglés (opcional)"
            name="nombreEn"
            maxLength={60}
            placeholder="Matcha bar"
            ayuda={
              categoria
                ? "Escríbelo de nuevo si lo tenía: vacío, se usa el nombre en español."
                : "Vacío, se usa el nombre en español."
            }
          />

          {categoria && (
            <div className="border-t border-border pt-4">
              {categoria.productos.length > 0 ? (
                <p className="text-text-muted">
                  Para borrar esta sección tiene que estar vacía. Ahora tiene{" "}
                  {categoria.productos.length} {categoria.productos.length === 1 ? "producto" : "productos"},
                  contando los quitados.
                </p>
              ) : (
                <BotonConfirmar
                  pregunta="Se borra para siempre."
                  confirmar="Sí, borrar"
                  cargando={pendiente}
                  onConfirmar={() =>
                    ejecutar(
                      () =>
                        borrarCategoria({
                          categoriaId: categoria.id,
                          reason: `Se borra la sección vacía ${categoria.nombre}`,
                        }),
                      onCerrar
                    )
                  }
                >
                  <PapeleraIcon size={18} />
                  Borrar sección
                </BotonConfirmar>
              )}
            </div>
          )}
        </CuerpoCajon>
        <PieCajon error={error}>
          <Button type="submit" cargando={pendiente}>
            {categoria ? "Guardar cambios" : "Crear sección"}
          </Button>
          <Button type="button" variant="terciario" onClick={onCerrar}>
            Cancelar
          </Button>
        </PieCajon>
      </Formulario>
    </Cajon>
  );
}
