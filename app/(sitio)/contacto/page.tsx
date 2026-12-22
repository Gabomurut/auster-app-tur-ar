import type { Metadata } from "next";
import { FormConsulta } from "@/components/consulta";
import { sitio, whatsapp } from "@/lib/sitio";

export const metadata: Metadata = { title: "Contacto" };

export default function Contacto() {
  return (
    <div className="caja seccion contacto">
      <div>
        <h1 className="h-pagina">Hablemos de tu viaje</h1>
        <p>Contanos destino, fechas y cuántos son, y te respondemos con una propuesta.</p>
        <p><a href={whatsapp("Hola, quiero consultar por un viaje.")}>WhatsApp {sitio.telefono}</a><br /><a href={`mailto:${sitio.email}`}>{sitio.email}</a><br />{sitio.direccion}</p>
      </div>
      <FormConsulta />
    </div>
  );
}
