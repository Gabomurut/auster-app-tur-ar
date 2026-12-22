export function slugify(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90);
}

export function precio(valor: number | null, moneda: string) {
  if (valor == null) return null;
  return `${moneda === "ARS" ? "$" : "USD"} ${valor.toLocaleString("es-AR")}`;
}

/** Pide a Cloudinary la foto recortada y liviana. Otras direcciones pasan sin cambios. */
export function foto(url: string, ancho: number, alto?: number) {
  const marca = "/image/upload/";
  if (!url.startsWith("https://res.cloudinary.com/") || !url.includes(marca)) return url;
  const t = [alto ? `c_fill,g_auto,w_${ancho},h_${alto}` : `c_limit,w_${ancho}`, "q_auto", "f_auto"].join(",");
  return url.replace(marca, `${marca}${t}/`);
}

/** Fecha de hoy en Buenos Aires, AAAA-MM-DD */
export const hoy = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
