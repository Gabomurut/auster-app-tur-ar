import Link from "next/link";
export default function NoEncontrado() {
  return <main className="caja seccion"><h1 className="h-pagina">No encontramos esta página</h1><p><Link className="boton" href="/viajes">Ver los viajes disponibles</Link></p></main>;
}
