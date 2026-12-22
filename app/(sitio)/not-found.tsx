import Link from "next/link";
export default function NoEncontrado() {
  return <div className="caja seccion"><h1 className="h-pagina">Este viaje ya no está publicado</h1><p>Puede que la salida haya pasado o que la dirección esté mal escrita.</p><p><Link className="boton" href="/viajes">Ver los viajes disponibles</Link></p></div>;
}
