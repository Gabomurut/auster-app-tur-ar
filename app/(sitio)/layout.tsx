import Link from "next/link";
import { Marca } from "@/components/marca";
import { sitio, whatsapp } from "@/lib/sitio";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="saltar" href="#contenido">Ir al contenido</a>
      <header className="cabecera">
        <div className="caja">
          <Link href="/" aria-label="Auster Viajes, inicio"><Marca /></Link>
          <nav aria-label="Principal">
            <Link href="/viajes">Viajes</Link>
            <Link href="/viajes?tipo=Salidas+grupales" className="solo-ancho">Salidas grupales</Link>
            <Link href="/#nosotros" className="solo-ancho">Nosotros</Link>
            <Link href="/contacto">Contacto</Link>
            <a href={whatsapp("Hola, quiero consultar por un viaje.")} className="boton chico solo-ancho">WhatsApp</a>
          </nav>
        </div>
      </header>
      <main id="contenido">{children}</main>
      <footer className="pie">
        <div className="caja">
          <Marca alto={72} clara />
          <div><p>{sitio.direccion}</p><p><a href={whatsapp("Hola, quiero consultar por un viaje.")}>{sitio.telefono}</a></p><p><a href={`mailto:${sitio.email}`}>{sitio.email}</a></p></div>
          <p className="legal">{sitio.legal}</p>
        </div>
      </footer>
    </>
  );
}
