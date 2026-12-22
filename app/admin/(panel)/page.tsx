import Link from "next/link";
import { desc } from "drizzle-orm";
import { Foto } from "@/components/foto";
import { BotonAccion } from "@/components/panel";
import { db } from "@/lib/db";
import { tours } from "@/lib/esquema";
import { exigirSesion } from "@/lib/sesion";
import { hoy, precio } from "@/lib/util";
import { alternarTour, duplicarTour, eliminarTour } from "../acciones";

export default async function Viajes() {
  await exigirSesion();
  const lista = await db.select().from(tours).orderBy(desc(tours.publicado), desc(tours.actualizado));
  return (
    <div className="caja panel">
      <div className="titular"><h1>Viajes</h1><Link className="boton" href="/admin/tours/nuevo">Cargar viaje</Link></div>
      {!lista.length && <p className="vacio">Todavía no hay viajes. Cargá el primero para que aparezca en el sitio.</p>}
      <ul className="filas">{lista.map((t) => {
        const vencido = t.publicado && t.mostrarHasta && t.mostrarHasta < hoy();
        return (
          <li key={t.id}>
            <div className="mini"><Foto url={t.portada} alt="" ancho={220} alto={148} sizes="110px" /></div>
            <div><Link className="nombre" href={`/admin/tours/${t.id}`}>{t.titulo}</Link><p>{[t.fechaTexto, precio(t.precio, t.moneda) ?? "A consultar"].filter(Boolean).join(", ")}</p></div>
            <div className="insignias"><span className={`insignia ${t.publicado && !vencido ? "verde" : ""}`}>{vencido ? "Vencido, no se ve" : t.publicado ? "Publicado" : "Borrador"}</span></div>
            <div className="acciones">
              <Link href={`/admin/tours/${t.id}`}>Editar</Link>
              <BotonAccion accion={alternarTour} id={t.id} extra={{ publicado: t.publicado ? "0" : "1" }}>{t.publicado ? "Ocultar" : "Publicar"}</BotonAccion>
              <BotonAccion accion={duplicarTour} id={t.id}>Duplicar</BotonAccion>
              <BotonAccion accion={eliminarTour} id={t.id} className="enlace peligro" confirmar={`¿Eliminar "${t.titulo}"? No se puede deshacer.`}>Eliminar</BotonAccion>
            </div>
          </li>
        );
      })}</ul>
    </div>
  );
}
