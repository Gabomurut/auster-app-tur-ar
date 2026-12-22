import type { Tour } from "@/lib/esquema";
import { sitio, whatsapp } from "@/lib/sitio";
import { foto, precio } from "@/lib/util";
import { FormConsulta } from "./consulta";
import { Foto } from "./foto";

export function Ficha({ tour, previa }: { tour: Tour; previa?: boolean }) {
  const p = precio(tour.precio, tour.moneda);
  return (
    <article>
      <div className="ficha-foto"><Foto url={tour.portada} alt="" ancho={2000} alto={900} prioridad sustituto={tour.regiones[0]} /></div>
      <div className="caja ficha">
        <div className="ficha-cuerpo">
          <h1 className="h-pagina">{tour.titulo}</h1>
          {tour.resumen && <p className="bajada">{tour.resumen}</p>}
          {tour.descripcion.split(/\n\s*\n/).filter(Boolean).map((x, i) => <p key={i} className="parrafo">{x}</p>)}

          {tour.itinerario.length > 0 && (
            <section><h2>Itinerario</h2>
              <ol className="dias">{tour.itinerario.map((d, i) => <li key={i}><h3>Día {i + 1}{d.titulo && `: ${d.titulo}`}</h3>{d.detalle && <p className="parrafo">{d.detalle}</p>}</li>)}</ol>
            </section>
          )}
          {(tour.incluye.length > 0 || tour.noIncluye.length > 0) && (
            <div className="listas">
              {tour.incluye.length > 0 && <section><h2>Incluye</h2><ul className="si">{tour.incluye.map((x, i) => <li key={i}>{x}</li>)}</ul></section>}
              {tour.noIncluye.length > 0 && <section><h2>No incluye</h2><ul className="no">{tour.noIncluye.map((x, i) => <li key={i}>{x}</li>)}</ul></section>}
            </div>
          )}
          {tour.galeria.length > 0 && (
            <section><h2>Fotos</h2><div className="galeria">{tour.galeria.map((g, i) => <a key={i} href={foto(g, 2000)} target="_blank" rel="noreferrer"><Foto url={g} alt={`${tour.titulo}, foto ${i + 1}`} ancho={800} alto={600} sizes="(max-width: 800px) 50vw, 25vw" /></a>)}</div></section>
          )}
        </div>
        <aside className="ficha-datos">
          <p className="ficha-precio"><small>{p ? "Desde" : "Precio"}</small>{p ?? "A consultar"}{p && <small>por persona</small>}</p>
          <dl>
            {tour.fechaTexto && <div><dt>Salida</dt><dd>{tour.fechaTexto}</dd></div>}
            {tour.duracion && <div><dt>Duración</dt><dd>{tour.duracion}</dd></div>}
            {tour.regiones.length > 0 && <div><dt>Destino</dt><dd>{tour.regiones.join(", ")}</dd></div>}
          </dl>
          <a className="boton" href="#consultar">Consultar este viaje</a>
          <a className="boton claro" href={whatsapp(`Hola, quiero consultar por "${tour.titulo}". ${sitio.url}/${tour.slug}`)}>Escribir por WhatsApp</a>
          {tour.itinerarioUrl && <a href={tour.itinerarioUrl} target="_blank" rel="noreferrer">Ver itinerario completo</a>}
          <p className="nota">Tarifas sujetas a disponibilidad al momento de confirmar la reserva.</p>
        </aside>
      </div>
      <section id="consultar" className="consultar"><div className="caja contacto">
        <div><h2>Consultá por este viaje</h2><p>Te pasamos disponibilidad, formas de pago y alternativas para {tour.titulo}.</p></div>
        {previa ? <p className="vacio">El formulario aparece acá cuando el viaje está publicado.</p> : <FormConsulta tourId={tour.id} />}
      </div></section>
    </article>
  );
}
