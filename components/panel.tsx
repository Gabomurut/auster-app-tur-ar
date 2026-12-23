"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { cambiarEstado, permisoDeSubida } from "@/app/admin/acciones";
import type { Dia } from "@/lib/esquema";
import type { Sugerida } from "@/lib/fotos-banco";
import { ESTADOS } from "@/lib/sitio";
import { foto } from "@/lib/util";

export function Menu({ nuevas }: { nuevas: number }) {
  const ruta = usePathname();
  const es = (r: string) => ((r === "/admin" ? ruta === r || ruta.startsWith("/admin/tours") : ruta.startsWith(r)) ? "page" : undefined);
  return (
    <nav aria-label="Panel">
      <Link href="/admin" aria-current={es("/admin")}>Viajes</Link>
      <Link href="/admin/portada" aria-current={es("/admin/portada")}>Portada</Link>
      <Link href="/admin/contenido" aria-current={es("/admin/contenido")}>Contenido</Link>
      <Link href="/admin/consultas" aria-current={es("/admin/consultas")}>Consultas{nuevas > 0 && <span className="cuenta">{nuevas}<span className="oculto"> nuevas</span></span>}</Link>
    </nav>
  );
}

export function BotonAccion({ accion, id, extra, children, confirmar, className = "enlace", disabled }: {
  accion: (d: FormData) => Promise<void>; id: number; extra?: Record<string, string>; children: React.ReactNode; confirmar?: string; className?: string; disabled?: boolean;
}) {
  return (
    <form action={accion} onSubmit={(e) => { if (confirmar && !confirm(confirmar)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      {Object.entries(extra ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <button className={className} disabled={disabled}>{children}</button>
    </form>
  );
}

export function SelectorEstado({ id, estado }: { id: number; estado: string }) {
  return (
    <form action={cambiarEstado}>
      <input type="hidden" name="id" value={id} />
      <label className="campo">Estado
        <select name="estado" key={estado} defaultValue={estado} onChange={(e) => e.currentTarget.form!.requestSubmit()}>
          {Object.entries(ESTADOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
    </form>
  );
}

export function Fotos({ name, inicial, varias, titulo, ayuda, sugeridas = [] }: { name: string; inicial: string[]; varias?: boolean; titulo: string; ayuda?: string; sugeridas?: Sugerida[] }) {
  const [urls, setUrls] = useState(inicial.filter(Boolean));
  const [aviso, setAviso] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const id = useId();

  async function subir(archivos: File[]) {
    setSubiendo(true); setAviso("");
    try {
      for (const [n, a] of archivos.entries()) {
        setAviso(`Subiendo ${n + 1} de ${archivos.length}…`);
        if (!a.type.startsWith("image/")) throw new Error(`${a.name} no es una imagen.`);
        if (a.size > 10 * 1024 * 1024) throw new Error(`${a.name} pesa más de 10 MB. Achicala y probá de nuevo.`);
        const p = await permisoDeSubida();
        if ("error" in p) throw new Error(p.error);
        const f = new FormData();
        f.append("file", a);
        for (const [k, v] of Object.entries(p.campos)) f.append(k, v);
        const r = await fetch(p.url, { method: "POST", body: f });
        if (!r.ok) throw new Error(`Cloudinary no aceptó ${a.name}. Revisá la configuración o probá con otra foto.`);
        const { secure_url } = await r.json();
        setUrls((u) => (varias ? [...u, secure_url] : [secure_url]));
      }
      setAviso("Listo. Guardá para aplicar el cambio.");
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "No se pudo subir la foto.");
    } finally { setSubiendo(false); }
  }

  return (
    <div className="ancho">
      <label className="campo" htmlFor={id}>{titulo}</label>
      {ayuda && <p className="ayuda">{ayuda}</p>}
      {urls.length > 0 && (
        <div className="fotos">{urls.map((u, i) => (
          <figure key={u + i}>
            <img src={foto(u, 340, 232)} alt={`Foto ${i + 1}`} />
            <input type="hidden" name={name} value={u} />
            <figcaption>
              {varias && i > 0 ? <button type="button" className="enlace" onClick={() => setUrls(urls.map((x, n) => (n === i - 1 ? urls[i] : n === i ? urls[i - 1] : x)))}>Adelantar</button> : <span />}
              <button type="button" className="enlace peligro" onClick={() => setUrls(urls.filter((_, n) => n !== i))}>Quitar</button>
            </figcaption>
          </figure>
        ))}</div>
      )}
      <input id={id} type="file" accept="image/*" multiple={varias} disabled={subiendo} onChange={(e) => { const a = [...(e.target.files ?? [])]; e.target.value = ""; if (a.length) subir(a); }} />
      <p className="ayuda" role="status">{aviso}</p>
      {sugeridas.some((s) => !urls.includes(s.url)) && (
        <details className="sugeridas"><summary>{varias ? "Sumar otra foto del destino" : "Cambiar por otra foto del destino"}</summary>
          <div className="fotos">{sugeridas.filter((s) => !urls.includes(s.url)).map((s) => (
            <figure key={s.url}>
              <button type="button" onClick={() => setUrls((u) => (varias ? [...u, s.url] : [s.url]))}><img src={s.mini} alt={`Usar esta foto: ${s.texto || "sin descripción"}`} title={s.texto} loading="lazy" /></button>
              <figcaption><a href={s.pagina} target="_blank" rel="noreferrer">{s.autor}</a></figcaption>
            </figure>
          ))}</div>
        </details>
      )}
    </div>
  );
}

export function EditorDias({ inicial }: { inicial: Dia[] }) {
  const [dias, setDias] = useState(() => inicial.map((d, i) => ({ ...d, clave: i })));
  return (
    <div className="editor-dias">
      {dias.map((d, i) => (
        <div className="dia" key={d.clave}>
          <div className="dia-pie"><span>Día {i + 1}</span><button type="button" className="enlace peligro" onClick={() => setDias(dias.filter((x) => x !== d))}>Quitar día</button></div>
          <input name="diaTitulo" aria-label={`Título del día ${i + 1}`} placeholder="Buenos Aires a Estambul" defaultValue={d.titulo} maxLength={160} />
          <textarea name="diaDetalle" aria-label={`Detalle del día ${i + 1}`} rows={3} defaultValue={d.detalle} maxLength={3000} />
        </div>
      ))}
      <button type="button" className="boton claro chico" onClick={() => setDias([...dias, { titulo: "", detalle: "", clave: Date.now() }])}>Agregar día</button>
    </div>
  );
}

type Campo = { name: string; titulo: string; largo?: boolean };
export function ListaEditable({ campos, inicial, agregar }: { campos: Campo[]; inicial: Record<string, string>[]; agregar: string }) {
  const [filas, setFilas] = useState(() => inicial.map((valores, clave) => ({ valores, clave })));
  return (
    <div className="editor-dias">
      {filas.map((f) => (
        <div className="dia" key={f.clave}>
          {campos.map((c) => (
            <label key={c.name}>{c.titulo}{c.largo ? <textarea name={c.name} rows={3} maxLength={2000} defaultValue={f.valores[c.name]} /> : <input name={c.name} maxLength={200} defaultValue={f.valores[c.name]} />}</label>
          ))}
          <div><button type="button" className="enlace peligro" onClick={() => setFilas(filas.filter((x) => x !== f))}>Quitar</button></div>
        </div>
      ))}
      <button type="button" className="boton claro chico" onClick={() => setFilas([...filas, { valores: {}, clave: Date.now() }])}>{agregar}</button>
    </div>
  );
}
