import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { BotonAccion, SelectorEstado } from "@/components/panel";
import { db } from "@/lib/db";
import { consultas } from "@/lib/esquema";
import { exigirSesion } from "@/lib/sesion";
import { ESTADOS } from "@/lib/sitio";
import { eliminarConsulta } from "../../acciones";

export default async function Consultas({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  await exigirSesion();
  const { estado } = await searchParams;
  const filtro = estado && Object.hasOwn(ESTADOS, estado) ? estado : undefined;
  const lista = await db.select().from(consultas).where(filtro ? eq(consultas.estado, filtro) : undefined).orderBy(desc(consultas.creada)).limit(300);
  return (
    <div className="caja panel">
      <div className="titular"><h1>Consultas</h1></div>
      <div className="filtros"><div role="group" aria-label="Estado">
        <Link href="/admin/consultas" aria-current={!filtro}>Todas</Link>
        {Object.entries(ESTADOS).map(([k, v]) => <Link key={k} href={`/admin/consultas?estado=${k}`} aria-current={filtro === k}>{v}</Link>)}
      </div></div>
      {!lista.length && <p className="vacio">{filtro ? "No hay consultas en este estado." : "Todavía no llegaron consultas. Van a aparecer acá apenas alguien complete el formulario del sitio."}</p>}
      {lista.map((c) => {
        const tel = c.telefono.replace(/\D/g, "");
        return (
          <article className="consulta" key={c.id}>
            <div>
              <h2>{c.nombre}</h2>
              <p>{c.creada.toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", dateStyle: "long", timeStyle: "short", hour12: false })}. {c.tourId ? <Link href={`/admin/tours/${c.tourId}`}>{c.tourTitulo}</Link> : c.tourTitulo || "Consulta general"}</p>
              {(c.viajeros || c.fecha) && <p>{c.viajeros && <>Viajan: <b>{c.viajeros}</b>. </>}{c.fecha && <>Cuándo: <b>{c.fecha}</b>.</>}</p>}
              {c.mensaje && <p className="mensaje">{c.mensaje}</p>}
              <p className="acciones"><a href={`mailto:${encodeURIComponent(c.email).replace("%40", "@")}`}>{c.email}</a>{tel && <a href={`tel:${tel}`}>{c.telefono}</a>}</p>
            </div>
            <div><SelectorEstado id={c.id} estado={c.estado} /><p /><BotonAccion accion={eliminarConsulta} id={c.id} className="enlace peligro" confirmar={`¿Eliminar la consulta de ${c.nombre}?`}>Eliminar</BotonAccion></div>
          </article>
        );
      })}
    </div>
  );
}
