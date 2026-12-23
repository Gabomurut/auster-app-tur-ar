export function slugify(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90);
}

export function precio(valor: number | null, moneda: string) {
  if (valor == null) return null;
  return `${moneda === "ARS" ? "$" : "USD"} ${valor.toLocaleString("es-AR")}`;
}

/** Datos del autor de una foto de Unsplash, guardados después del # de su dirección. */
export function deUnsplash(url: string) {
  if (!url.startsWith("https://images.unsplash.com/")) return null;
  const d = new URLSearchParams(url.split("#")[1] ?? ""), id = d.get("id") ?? "", autor = d.get("autor") ?? "", perfil = d.get("perfil") ?? "";
  return { id: /^[\w-]{5,20}$/.test(id) ? id : "", autor, perfil: /^[\w-]{1,60}$/.test(perfil) ? perfil : "" };
}

/** Pide a Cloudinary o a Unsplash la foto recortada y liviana. Otras direcciones pasan sin cambios. */
export function foto(url: string, ancho: number, alto?: number) {
  if (url.startsWith("https://images.unsplash.com/")) {
    const u = new URL(url);
    u.hash = "";
    for (const [k, v] of Object.entries({ w: String(ancho), h: alto ? String(alto) : "", fit: alto ? "crop" : "max", q: "75", auto: "format" })) if (v) u.searchParams.set(k, v);
    return u.href;
  }
  const marca = "/image/upload/";
  if (!url.startsWith("https://res.cloudinary.com/") || !url.includes(marca)) return url;
  const t = [alto ? `c_fill,g_auto,w_${ancho},h_${alto}` : `c_limit,w_${ancho}`, "q_auto", "f_auto"].join(",");
  return url.replace(marca, `${marca}${t}/`);
}

/** Fecha de hoy en Buenos Aires, AAAA-MM-DD */
export const hoy = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });

/** Equivalente en pesos de un precio en dólares, con la cotización cargada en el panel. */
export function enPesos(t: { precio: number | null; moneda: string }, cotizacion: number | null) {
  if (t.moneda !== "USD" || t.precio == null || !cotizacion) return null;
  return `Aprox. $ ${Math.round(t.precio * cotizacion).toLocaleString("es-AR")} (dólar a $ ${cotizacion.toLocaleString("es-AR")})`;
}

export function disponibilidad(cupos: number | null) {
  if (cupos == null || cupos > 10) return null;
  return cupos === 0 ? "Completo" : cupos === 1 ? "Queda 1 lugar" : `Quedan ${cupos} lugares`;
}

export function vigencia(hasta: string | null) {
  if (!hasta || hasta < hoy()) return null;
  return `Precio válido hasta el ${new Date(`${hasta}T12:00:00Z`).toLocaleDateString("es-AR", { day: "numeric", month: "long", timeZone: "UTC" })}`;
}
