import type { Tour } from "@/lib/esquema";
import { sitio, whatsapp } from "@/lib/sitio";
import { deUnsplash, disponibilidad, enPesos, foto, precio, vigencia } from "@/lib/util";
import { FormConsulta } from "./consulta";
import { Foto } from "./foto";

export function Ficha({ tour, previa, cotizacion }: { tour: Tour; previa?: boolean; cotizacion: number | null }) {
  const p = precio(tour.precio, tour.moneda);
  const pesos = enPesos(tour, cotizacion);
  const lugares = disponibilidad(tour.cupos);
  const valido = vigencia(tour.precioHasta);
  const completo = tour.cupos === 0;
  const wa = whatsapp(`Hola, quiero consultar por "${tour.titulo}". ${sitio.url}/${tour.slug}`);
  const autores = [...new Map([tour.portada, ...tour.galeria].map(deUnsplash).filter((x) => x?.autor && x.perfil).map((x) => [x!.perfil, x!.autor])).entries()];
  const ref = "utm_source=auster_viajes&utm_medium=referral";
  return (
    <article>
      <div className="ficha-foto"><Foto url={tour.portada} alt="" ancho={2000} alto={900} prioridad sustituto={tour.regiones[0]} /></div>
      <div className="caja ficha">
        <div className="ficha-cuerpo">
          <h1 className="h-pagina">{tour.titulo}</h1>
          {tour.resumen && <p className="bajada">{tour.resumen}</p>}
          {tour.descripcion.split(/\n\s*\n/).filter(Boolean).map((x, i) => <p key={i} className="parrafo">{x}</p>)}

          {tour.opciones.length > 0 && (
            <section><h2>Opciones y precios</h2>
              <ul className="precios">{tour.opciones.map((o, i) => <li key={i}><div><b>{o.nombre}</b>{o.detalle && <span>{o.detalle}</span>}</div><strong>{precio(o.precio, tour.moneda) ?? "A consultar"}</strong></li>)}</ul>
              {tour.precioNota && <p className="nota">Precios {tour.precioNota}.</p>}
            </section>
          )}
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
          {autores.length > 0 && <p className="nota">Fotos: {autores.map(([perfil, autor], i) => <span key={perfil}>{i > 0 && ", "}<a href={`https://unsplash.com/@${perfil}?${ref}`} target="_blank" rel="noreferrer">{autor}</a></span>)} en <a href={`https://unsplash.com/?${ref}`} target="_blank" rel="noreferrer">Unsplash</a></p>}
        </div>
        <aside className="ficha-datos">
          <p className="ficha-precio"><small>{p ? "Desde" : "Precio"}</small>{p ?? "A consultar"}{p && tour.precioNota && <small>{tour.precioNota}</small>}</p>
          {pesos && <p className="nota">{pesos}</p>}
          {(lugares || valido) && <p className="urgencia">{lugares && <b>{lugares}</b>}{valido && <span>{valido}</span>}</p>}
          <dl>
            {tour.fechaTexto && <div><dt>Salida</dt><dd>{tour.fechaTexto}</dd></div>}
            {tour.duracion && <div><dt>Duración</dt><dd>{tour.duracion}</dd></div>}
            {tour.regiones.length > 0 && <div><dt>Destino</dt><dd>{tour.regiones.join(", ")}</dd></div>}
          </dl>
          <a className="boton" href="#consultar">{completo ? "Avisarme si se libera" : "Consultar este viaje"}</a>
          <a className="boton claro" href={wa}>Escribir por WhatsApp</a>
          {tour.itinerarioUrl && <a href={tour.itinerarioUrl} target="_blank" rel="noreferrer">Ver itinerario completo</a>}
          <p className="nota">Tarifas sujetas a disponibilidad al momento de confirmar la reserva.</p>
        </aside>
      </div>
      <section id="consultar" className="consultar"><div className="caja contacto">
        {completo
          ? <div><h2>Este viaje está completo</h2><p>Dejanos tus datos y te avisamos si se libera un lugar o abrimos otra fecha para {tour.titulo}.</p></div>
          : <div><h2>Consultá por este viaje</h2><ol className="pasos">
              <li><b>Nos escribís.</b> Consultar no te compromete a nada.</li>
              <li><b>Te confirmamos</b> disponibilidad, precio y formas de pago.</li>
              <li><b>Reservás</b> y te acompañamos hasta la vuelta.</li>
            </ol></div>}
        {previa ? <p className="vacio">El formulario aparece acá cuando el viaje está publicado.</p> : <FormConsulta tourId={tour.id} />}
      </div></section>
      <div className="barra-movil">
        <span><small>{p ? "Desde" : "Precio"}</small><b>{p ?? "A consultar"}</b></span>
        <a className="boton claro chico" href={wa}>WhatsApp</a>
        <a className="boton chico" href="#consultar">{completo ? "Avisarme" : "Consultar"}</a>
      </div>
    </article>
  );
}
