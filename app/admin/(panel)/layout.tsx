import Link from "next/link";
import { eq } from "drizzle-orm";
import { Marca } from "@/components/marca";
import { Menu } from "@/components/panel";
import { db } from "@/lib/db";
import { consultas } from "@/lib/esquema";
import { exigirSesion } from "@/lib/sesion";
import { salir } from "../acciones";

export default async function Layout({ children }: { children: React.ReactNode }) {
  await exigirSesion();
  const nuevas = await db.$count(consultas, eq(consultas.estado, "nueva"));
  return (
    <>
      <header className="panel-cabecera"><div className="caja">
        <Marca alto={44} /><Menu nuevas={nuevas} />
        <Link href="/" target="_blank">Ver el sitio</Link>
        <form action={salir}><button className="enlace">Salir</button></form>
      </div></header>
      <main>{children}</main>
    </>
  );
}
