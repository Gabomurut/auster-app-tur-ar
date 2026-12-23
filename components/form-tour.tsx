import { guardarTour } from "@/app/admin/acciones";
import type { Tour } from "@/lib/esquema";
import type { Sugerida } from "@/lib/fotos-banco";
import { REGIONES, TIPOS } from "@/lib/sitio";
import { Formulario } from "./formulario";
import { EditorDias, Fotos, ListaEditable } from "./panel";

/** t: viaje guardado. datos: valores iniciales de un viaje nuevo. */
export function FormTour({ t, datos, sugeridas }: { t?: Tour; datos?: Partial<Tour>; sugeridas?: Sugerida[] }) {
  const v: Partial<Tour> | undefined = t ?? datos;
  const tildes = (name: "regiones" | "tipos", ops: string[]) => ops.map((o) => <label key={o}><input type="checkbox" name={name} value={o} defaultChecked={v?.[name]?.includes(o)} />{o}</label>);
  return (
    <Formulario accion={guardarTour} className="form" botones={<>
      <button className="boton" name="publicado" value="1">{t?.publicado ? "Guardar cambios" : "Publicar"}</button>
      <button className="boton claro" name="publicado" value="0">{t?.publicado ? "Pasar a borrador" : "Guardar borrador"}</button>
    </>}>
      {t && <input type="hidden" name="id" value={t.id} />}
      <label className="ancho">Título<input name="titulo" required maxLength={160} defaultValue={v?.titulo} /></label>
      <label className="ancho">Resumen<input name="resumen" maxLength={240} defaultValue={v?.resumen} /><p className="ayuda">Una frase. Aparece en la tarjeta del viaje y en Google.</p></label>
      <label>Fecha de salida<input name="fechaTexto" maxLength={120} placeholder="12 de marzo de 2027" defaultValue={v?.fechaTexto} /></label>
      <label>Duración<input name="duracion" maxLength={80} placeholder="8 días / 7 noches" defaultValue={v?.duracion} /></label>
      <label>Moneda<select name="moneda" defaultValue={v?.moneda ?? "USD"}><option value="USD">Dólares (USD)</option><option value="ARS">Pesos ($)</option></select></label>
      <label>Precio desde, por persona<input name="precio" inputMode="numeric" maxLength={14} defaultValue={v?.precio?.toLocaleString("es-AR") ?? ""} /><p className="ayuda">Vacío muestra “A consultar”.</p></label>
      <label className="ancho">Aclaración del precio<input name="precioNota" maxLength={90} defaultValue={v?.precioNota ?? "por persona"} /><p className="ayuda">Va al lado del precio. Ejemplo: por persona en base doble.</p></label>
      <label>Lugares disponibles<input name="cupos" type="number" min={0} max={9999} defaultValue={v?.cupos ?? ""} /><p className="ayuda">Con 10 o menos avisa “Quedan N lugares”. Con 0, “Completo”. Vacío no muestra nada.</p></label>
      <label>Precio válido hasta<input name="precioHasta" type="date" defaultValue={v?.precioHasta ?? ""} /><p className="ayuda">Opcional. El aviso se quita solo al vencer.</p></label>
      <div className="ancho"><span className="campo">Destino</span><div className="opciones">{tildes("regiones", REGIONES)}</div></div>
      <div className="ancho"><span className="campo">Tipo de viaje</span><div className="opciones">{tildes("tipos", TIPOS)}</div></div>

      <fieldset className="bloque"><legend>Opciones y precios</legend>
        <p className="ayuda ancho">Para viajes con varios hoteles, fechas o bases. En “Precio desde” poné el más bajo.</p>
        <ListaEditable agregar="Agregar opción" inicial={(v?.opciones ?? []).map((o) => ({ opNombre: o.nombre, opDetalle: o.detalle, opPrecio: o.precio?.toLocaleString("es-AR") ?? "" }))}
          campos={[{ name: "opNombre", titulo: "Hotel u opción" }, { name: "opDetalle", titulo: "Detalle (fecha, régimen)" }, { name: "opPrecio", titulo: "Precio por persona" }]} />
      </fieldset>

      <fieldset className="bloque"><legend>Fotos</legend>
        <Fotos name="portada" titulo="Foto principal" ayuda="Horizontal, de 1600 píxeles de ancho o más. Hasta 10 MB." inicial={[v?.portada ?? ""]} sugeridas={sugeridas} />
        <Fotos name="galeria" titulo="Galería" varias inicial={v?.galeria ?? []} sugeridas={sugeridas} />
      </fieldset>

      <fieldset className="bloque"><legend>Contenido</legend>
        <label className="ancho">Descripción<textarea name="descripcion" rows={8} maxLength={12000} defaultValue={v?.descripcion} /><p className="ayuda">Dejá una línea en blanco para separar párrafos.</p></label>
        <label>Incluye<textarea name="incluye" rows={7} defaultValue={v?.incluye?.join("\n")} /><p className="ayuda">Un servicio por línea.</p></label>
        <label>No incluye<textarea name="noIncluye" rows={7} defaultValue={v?.noIncluye?.join("\n")} /><p className="ayuda">Un ítem por línea.</p></label>
      </fieldset>

      <fieldset className="bloque"><legend>Itinerario día por día</legend>
        <EditorDias inicial={v?.itinerario ?? []} />
        <label className="ancho">Enlace al itinerario en PDF o Drive<input name="itinerarioUrl" type="url" maxLength={600} placeholder="https://" defaultValue={v?.itinerarioUrl} /></label>
      </fieldset>

      <fieldset className="bloque"><legend>Publicación</legend>
        <label>Mostrar hasta<input name="mostrarHasta" type="date" defaultValue={v?.mostrarHasta ?? ""} /><p className="ayuda">Pasado ese día, el viaje se retira solo del sitio.</p></label>
        <label>Dirección en el sitio<input name="slug" maxLength={90} defaultValue={t?.slug} placeholder="Se arma con el título" /><p className="ayuda">austerviajes.tur.ar/<b>{t?.slug ?? "nombre-del-viaje"}</b></p></label>
        <label className="tilde ancho"><input type="checkbox" name="destacado" value="1" defaultChecked={v?.destacado} />Destacar: aparece primero en el inicio</label>
      </fieldset>
    </Formulario>
  );
}
