import { redirect } from "next/navigation";
import { Formulario } from "@/components/formulario";
import { Marca } from "@/components/marca";
import { configurado, haySesion } from "@/lib/sesion";
import { ingresar } from "../acciones";

export default async function Ingreso() {
  if (await haySesion()) redirect("/admin");
  return (
    <main className="ingreso">
      <Marca alto={72} />
      <h1>Ingresar al panel</h1>
      {!configurado() && <p className="aviso error">Falta configurar ADMIN_EMAIL, ADMIN_PASSWORD y AUTH_SECRET (32 caracteres o más) en Vercel.</p>}
      <Formulario accion={ingresar} className="form" botones={<button className="boton">Ingresar</button>}>
        <label>Email<input name="email" type="email" required autoComplete="username" /></label>
        <label>Contraseña<input name="password" type="password" required autoComplete="current-password" /></label>
      </Formulario>
    </main>
  );
}
