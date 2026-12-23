import { foto } from "@/lib/util";

/** Foto adaptable. Sin imagen cargada muestra un fondo de marca con el nombre. */
export function Foto({ url, alt, ancho, alto, sizes = "100vw", prioridad, sustituto }: {
  url: string; alt: string; ancho: number; alto: number; sizes?: string; prioridad?: boolean; sustituto?: string;
}) {
  if (!url) return <div className="sin-foto" aria-hidden="true"><span>{sustituto ?? ""}</span></div>;
  const anchos = [0.35, 0.6, 1].map((f) => Math.round(ancho * f));
  return (
    <img
      src={foto(url, ancho, alto)}
      srcSet={/^https:\/\/(res\.cloudinary|images\.unsplash)\.com\//.test(url) ? anchos.map((a) => `${foto(url, a, Math.round((a * alto) / ancho))} ${a}w`).join(", ") : undefined}
      sizes={sizes} alt={alt} width={ancho} height={alto}
      loading={prioridad ? "eager" : "lazy"} fetchPriority={prioridad ? "high" : undefined}
    />
  );
}
