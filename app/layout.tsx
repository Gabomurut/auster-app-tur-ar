import type { Metadata } from "next";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/open-sans";
import "./estilos.css";
import { sitio } from "@/lib/sitio";

export const metadata: Metadata = {
  metadataBase: new URL(sitio.url),
  title: { default: `${sitio.nombre} | Paquetes y salidas grupales`, template: `%s | ${sitio.nombre}` },
  description: sitio.descripcion,
  openGraph: { siteName: sitio.nombre, locale: "es_AR", type: "website" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es-AR"><body>{children}</body></html>;
}
