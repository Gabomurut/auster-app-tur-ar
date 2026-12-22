import { asc } from "drizzle-orm";
import { Formulario } from "@/components/formulario";
import { BotonAccion, Fotos } from "@/components/panel";
import { db } from "@/lib/db";
import { banners, type Banner } from "@/lib/esquema";
import { exigirSesion } from "@/lib/sesion";
import { eliminarBanner, guardarBanner, subirBanner } from "../../acciones";

const Form = ({ b }: { b?: Banner }) => (
  <Formulario accion={guardarBanner} className="form" botones={<button className="boton">{b ? "Guardar" : "Agregar a la portada"}</button>}>
    {b && <input type="hidden" name="id" value={b.id} />}
    <Fotos name="imagen" titulo="Foto" ayuda="Horizontal, de 2000 píxeles de ancho o más. Hasta 10 MB." inicial={[b?.imagen ?? ""]} />
    <label className="ancho">Título<input name="titulo" required maxLength={120} defaultValue={b?.titulo} /></label>
    <label className="ancho">Bajada<input name="bajada" maxLength={240} defaultValue={b?.bajada} /></label>
    <label>Texto del botón<input name="botonTexto" maxLength={40} defaultValue={b?.botonTexto} placeholder="Ver viaje" /></label>
    <label>A dónde lleva<input name="botonUrl" maxLength={600} defaultValue={b?.botonUrl} placeholder="/islas-griegas-y-turquia" /></label>
    <label className="tilde ancho"><input type="checkbox" name="activo" value="1" defaultChecked={b?.activo ?? true} />Mostrar en el inicio</label>
  </Formulario>
);

export default async function PortadaPanel() {
  await exigirSesion();
  const lista = await db.select().from(banners).orderBy(asc(banners.orden), asc(banners.id));
  return (
    <div className="caja panel">
      <div className="titular"><h1>Portada</h1></div>
      <p>Estas láminas rotan en la parte de arriba del inicio, en este orden.</p>
      {lista.map((b, i) => (
        <section key={b.id} className="lamina-panel">
          <div className="titular"><h2>Lámina {i + 1}: {b.titulo}</h2>
            <div className="acciones">
              <BotonAccion accion={subirBanner} id={b.id} disabled={i === 0}>Subir un lugar</BotonAccion>
              <BotonAccion accion={eliminarBanner} id={b.id} className="enlace peligro" confirmar={`¿Eliminar "${b.titulo}" de la portada?`}>Eliminar</BotonAccion>
            </div>
          </div>
          <Form b={b} />
        </section>
      ))}
      <section className="lamina-panel"><h2>Agregar lámina</h2><Form key={lista.length} /></section>
    </div>
  );
}
