import { Formulario } from "@/components/formulario";
import { Fotos, ListaEditable } from "@/components/panel";
import { leerAjustes } from "@/lib/consultas-db";
import { exigirSesion } from "@/lib/sesion";
import { REGIONES } from "@/lib/sitio";
import { guardarAjustes } from "../../acciones";

export default async function Contenido() {
  await exigirSesion();
  const a = await leerAjustes();
  return (
    <div className="caja panel">
      <div className="titular"><h1>Contenido del inicio</h1></div>
      <p>Lo que quede vacío no se muestra en el sitio.</p>
      <Formulario accion={guardarAjustes} className="form" botones={<button className="boton">Guardar cambios</button>}>
        <fieldset className="bloque"><legend>Precios en pesos</legend>
          <label>Cotización del dólar<input name="cotizacion" inputMode="numeric" maxLength={10} defaultValue={a.cotizacion?.toLocaleString("es-AR") ?? ""} /><p className="ayuda">Con este valor, los viajes en dólares muestran también su equivalente en pesos. Actualizalo seguido.</p></label>
        </fieldset>
        <fieldset className="bloque"><legend>Reseñas y trayectoria</legend>
          <label className="ancho">Enlace a las reseñas de Google<input name="resenasUrl" type="url" maxLength={600} defaultValue={a.resenas.url} /></label>
          <label>Puntaje<input name="resenasPuntaje" maxLength={5} defaultValue={a.resenas.puntaje} /></label>
          <label>Cantidad de reseñas<input name="resenasCantidad" maxLength={10} defaultValue={a.resenas.cantidad} /></label>
          <label className="ancho">Datos de trayectoria<textarea name="cifras" rows={4} defaultValue={a.cifras.join("\n")} /><p className="ayuda">Uno por línea, hasta cinco. Van debajo de la portada.</p></label>
        </fieldset>
        <fieldset className="bloque"><legend>Quiénes somos</legend>
          <label className="ancho">Título<input name="nosotrosTitulo" maxLength={120} defaultValue={a.nosotros.titulo} /></label>
          <label className="ancho">Texto<textarea name="nosotrosTexto" rows={7} maxLength={4000} defaultValue={a.nosotros.texto} /></label>
          <Fotos name="nosotrosFoto" titulo="Foto" ayuda="Ideal: el equipo o un grupo en viaje, con su autorización." inicial={[a.nosotros.foto]} />
        </fieldset>
        <fieldset className="bloque"><legend>Testimonios</legend>
          <ListaEditable agregar="Agregar testimonio" inicial={a.testimonios} campos={[{ name: "nombre", titulo: "Nombre" }, { name: "viaje", titulo: "Viaje que hizo" }, { name: "texto", titulo: "Testimonio", largo: true }]} />
        </fieldset>
        <fieldset className="bloque"><legend>Preguntas frecuentes</legend>
          <ListaEditable agregar="Agregar pregunta" inicial={a.preguntas} campos={[{ name: "pregunta", titulo: "Pregunta" }, { name: "respuesta", titulo: "Respuesta", largo: true }]} />
        </fieldset>
        <fieldset className="bloque"><legend>Fotos de los destinos</legend>
          <p className="ayuda ancho">Si un destino no tiene foto propia, usa la de uno de sus viajes.</p>
          {REGIONES.map((r) => <Fotos key={r} name={`destino:${r}`} titulo={r} inicial={[a.destinos[r] ?? ""]} />)}
        </fieldset>
      </Formulario>
    </div>
  );
}
