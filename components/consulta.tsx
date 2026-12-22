import { enviarConsulta } from "@/app/(sitio)/acciones";
import { Formulario } from "./formulario";

export function FormConsulta({ tourId }: { tourId?: number }) {
  return (
    <Formulario accion={enviarConsulta} className="form" reemplazar botones={<button className="boton">Enviar consulta</button>}>
      {tourId && <input type="hidden" name="tourId" value={tourId} />}
      <div className="trampa" aria-hidden="true"><label>No completar<input name="sitio_web" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="ancho">Nombre y apellido<input name="nombre" required maxLength={120} autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required maxLength={160} autoComplete="email" /></label>
      <label>Teléfono o WhatsApp<input name="telefono" type="tel" maxLength={40} autoComplete="tel" /></label>
      <label>¿Cuántos viajan?<input name="viajeros" maxLength={60} placeholder="2 adultos y 1 menor" /></label>
      <label>¿Cuándo?<input name="fecha" maxLength={60} placeholder="Segunda quincena de julio" /></label>
      <label className="ancho">Contanos qué tenés en mente<textarea name="mensaje" rows={4} maxLength={3000} /></label>
    </Formulario>
  );
}
