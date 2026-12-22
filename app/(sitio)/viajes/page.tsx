import type { Metadata } from "next";
import Link from "next/link";
import { Tarjeta } from "@/components/tarjeta";
import { leerAjustes, toursVisibles } from "@/lib/consultas-db";
import { REGIONES, TIPOS, whatsapp } from "@/lib/sitio";

type P = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const leer = async (p: P) => {
  const s = await p.searchParams;
  return { region: REGIONES.find((r) => r === s.region), tipo: TIPOS.find((t) => t === s.tipo) };
};
const titulo = (f: { region?: string; tipo?: string }) => (f.tipo && f.region ? `${f.tipo}: ${f.region}` : f.region ? `Viajes: ${f.region}` : (f.tipo ?? "Todos los viajes"));

export async function generateMetadata(p: P): Promise<Metadata> {
  return { title: titulo(await leer(p)) };
}

export default async function Viajes(p: P) {
  const f = await leer(p);
  const [tours, { cotizacion }] = await Promise.all([toursVisibles(f), leerAjustes()]);
  const ruta = (c: { region?: string; tipo?: string }) => {
    const q = new URLSearchParams(Object.entries(c).filter((e): e is [string, string] => !!e[1])).toString();
    return q ? `/viajes?${q}` : "/viajes";
  };
  return (
    <div className="caja seccion">
      <h1 className="h-pagina">{titulo(f)}</h1>
      <div className="filtros">
        <div role="group" aria-label="Destino">
          <Link href={ruta({ tipo: f.tipo })} aria-current={!f.region}>Todos los destinos</Link>
          {REGIONES.map((r) => <Link key={r} href={ruta({ ...f, region: r })} aria-current={f.region === r}>{r}</Link>)}
        </div>
        <div role="group" aria-label="Tipo de viaje">
          <Link href={ruta({ region: f.region })} aria-current={!f.tipo}>Todos los tipos</Link>
          {TIPOS.map((t) => <Link key={t} href={ruta({ ...f, tipo: t })} aria-current={f.tipo === t}>{t}</Link>)}
        </div>
      </div>
      {tours.length ? <div className="grilla">{tours.map((t) => <Tarjeta key={t.id} tour={t} cotizacion={cotizacion} />)}</div>
        : <p className="vacio">No hay salidas publicadas con esta combinación. Probá otro destino o <a href={whatsapp(`Hola, busco un viaje: ${titulo(f)}.`)}>pedinos que te lo armemos</a>.</p>}
    </div>
  );
}
