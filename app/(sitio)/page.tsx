import Link from "next/link";
import { FormConsulta } from "@/components/consulta";
import { Portada } from "@/components/portada";
import { Tarjeta } from "@/components/tarjeta";
import { bannersActivos, toursVisibles } from "@/lib/consultas-db";
import { REGIONES, sitio, TIPOS, whatsapp } from "@/lib/sitio";

export const revalidate = 3600;

export default async function Inicio() {
  const [banners, tours] = await Promise.all([bannersActivos(), toursVisibles()]);
  const cuenta = (campo: "regiones" | "tipos", v: string) => tours.filter((t) => t[campo].includes(v)).length;
  const regiones = REGIONES.map((r) => ({ r, n: cuenta("regiones", r) })).filter((x) => x.n);
  const tipos = TIPOS.filter((t) => cuenta("tipos", t));
  return (
    <>
      {banners.length ? <Portada banners={banners} /> : <h1 className="oculto">{sitio.nombre}</h1>}

      <section className="caja seccion">
        <div className="titular"><h2>Próximos viajes</h2>{tours.length > 5 && <Link href="/viajes">Ver los {tours.length} viajes</Link>}</div>
        {tours.length ? (
          <div className="grilla mixta">{tours.slice(0, 5).map((t, i) => <Tarjeta key={t.id} tour={t} grande={i === 0} />)}</div>
        ) : (
          <p className="vacio">Estamos armando las próximas salidas. <a href={whatsapp("Hola, quiero consultar por un viaje.")}>Escribinos por WhatsApp</a> y te contamos qué se viene.</p>
        )}
      </section>

      {regiones.length > 0 && (
        <section className="regiones">
          <div className="caja">
            <h2>¿A dónde querés ir?</h2>
            <ul>{regiones.map(({ r, n }) => <li key={r}><Link href={`/viajes?region=${encodeURIComponent(r)}`}>{r}<small>{n} {n === 1 ? "viaje" : "viajes"}</small></Link></li>)}</ul>
            {tipos.length > 0 && <p className="tipos">O elegí por tipo de viaje: {tipos.map((t) => <Link key={t} href={`/viajes?tipo=${encodeURIComponent(t)}`}>{t}</Link>)}</p>}
          </div>
        </section>
      )}

      <section className="caja seccion contacto">
        <div>
          <h2>¿No encontraste tu viaje? Lo armamos.</h2>
          <p>Contanos destino, fechas y cuántos son. Diseñamos viajes a medida para parejas, familias, amigos y grupos.</p>
          <p><a href={whatsapp("Hola, quiero armar un viaje a medida.")}>Prefiero hablar por WhatsApp</a></p>
        </div>
        <FormConsulta />
      </section>
    </>
  );
}
