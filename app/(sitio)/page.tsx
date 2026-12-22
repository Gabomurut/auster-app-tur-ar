import Link from "next/link";
import { FormConsulta } from "@/components/consulta";
import { Foto } from "@/components/foto";
import { Portada } from "@/components/portada";
import { Resenas } from "@/components/resenas";
import { Tarjeta } from "@/components/tarjeta";
import { bannersActivos, leerAjustes, toursVisibles } from "@/lib/consultas-db";
import { REGIONES, sitio, TIPOS, whatsapp } from "@/lib/sitio";

export const revalidate = 3600;

export default async function Inicio() {
  const [banners, tours, a] = await Promise.all([bannersActivos(), toursVisibles(), leerAjustes()]);
  const cuenta = (campo: "regiones" | "tipos", v: string) => tours.filter((t) => t[campo].includes(v)).length;
  const regiones = REGIONES.map((r) => ({ r, n: cuenta("regiones", r), foto: a.destinos[r] || tours.find((t) => t.portada && t.regiones.includes(r))?.portada || "" })).filter((x) => x.n);
  const tipos = TIPOS.filter((t) => cuenta("tipos", t));
  // Se elige la grilla según la cantidad, para que no queden filas incompletas
  const muestra = tours.slice(0, 7);
  const grande = muestra.length % 3 === 1 || muestra.length === 5;
  const grilla = muestra.length === 2 || muestra.length === 5 ? "grilla mixta par" : "grilla mixta";
  return (
    <>
      {banners.length ? <Portada banners={banners} /> : <h1 className="oculto">{sitio.nombre}</h1>}

      {(a.resenas.url || a.cifras.length > 0) && (
        <div className="credenciales"><ul className="caja">
          {a.resenas.url && <li><a href={a.resenas.url} target="_blank" rel="noreferrer">{a.resenas.puntaje && <><b>{a.resenas.puntaje}</b> <span className="estrella" aria-hidden="true">★</span> </>}{a.resenas.cantidad ? `${a.resenas.cantidad} reseñas en Google` : "Reseñas en Google"}</a></li>}
          {a.cifras.map((c) => <li key={c}>{c}</li>)}
        </ul></div>
      )}

      <section className="caja seccion">
        <div className="titular"><h2>Próximos viajes</h2>{tours.length > 7 && <Link href="/viajes">Ver los {tours.length} viajes</Link>}</div>
        {tours.length ? (
          <div className={grilla}>{muestra.map((t, i) => <Tarjeta key={t.id} tour={t} grande={grande && i === 0} cotizacion={a.cotizacion} />)}</div>
        ) : (
          <p className="vacio">Estamos armando las próximas salidas. <a href={whatsapp("Hola, quiero consultar por un viaje.")}>Escribinos por WhatsApp</a> y te contamos qué se viene.</p>
        )}
      </section>

      {regiones.length > 0 && (
        <section className="caja seccion sin-techo">
          <h2>¿A dónde querés ir?</h2>
          <ul className="mosaico" data-n={Math.min(regiones.length, 7)}>{regiones.map(({ r, n, foto }) => (
            <li key={r}><Link href={`/viajes?region=${encodeURIComponent(r)}`}>
              <Foto url={foto} alt="" ancho={1400} alto={700} sizes="(max-width: 800px) 100vw, 60vw" />
              <span>{r}<small>{n} {n === 1 ? "viaje" : "viajes"}</small></span>
            </Link></li>
          ))}</ul>
          {tipos.length > 1 && <p className="tipos">O elegí por tipo de viaje: {tipos.map((t) => <Link key={t} href={`/viajes?tipo=${encodeURIComponent(t)}`}>{t}</Link>)}</p>}
        </section>
      )}

      {process.env.GOOGLE_PLACES_API_KEY && a.resenas.url && <Resenas url={a.resenas.url} cantidad={a.resenas.cantidad} />}

      {a.nosotros.titulo && a.nosotros.texto && (
        <section id="nosotros" className="nosotros">
          {a.nosotros.foto && <Foto url={a.nosotros.foto} alt="" ancho={1600} alto={1000} sizes="(max-width: 860px) 100vw, 55vw" />}
          <div>
            <h2>{a.nosotros.titulo}</h2>
            {a.nosotros.texto.split(/\n\s*\n/).map((x, i) => <p key={i} className="parrafo">{x}</p>)}
            {a.resenas.url && <a className="boton" href={a.resenas.url} target="_blank" rel="noreferrer">Leer las reseñas en Google</a>}
          </div>
        </section>
      )}

      {a.testimonios.length > 0 && (
        <section className="caja seccion">
          <h2>Historias de nuestros viajeros</h2>
          <div className="testimonios">{a.testimonios.map((t, i) => <figure key={i}><blockquote className="parrafo">{t.texto}</blockquote><figcaption><b>{t.nombre}</b>{t.viaje && <span>{t.viaje}</span>}</figcaption></figure>)}</div>
        </section>
      )}

      {a.preguntas.length > 0 && (
        <section className="caja seccion preguntas">
          <h2>Preguntas frecuentes</h2>
          <div>{a.preguntas.map((q, i) => <details key={i}><summary>{q.pregunta}</summary><p className="parrafo">{q.respuesta}</p></details>)}</div>
        </section>
      )}

      <section className="fondo-arena"><div className="caja seccion contacto">
        <div>
          <h2>¿No encontraste tu viaje? Lo armamos.</h2>
          <p>Contanos destino, fechas y cuántos son. Diseñamos viajes a medida para parejas, familias, amigos y grupos.</p>
          <p><a href={whatsapp("Hola, quiero armar un viaje a medida.")}>Prefiero hablar por WhatsApp</a></p>
        </div>
        <FormConsulta />
      </div></section>
    </>
  );
}
