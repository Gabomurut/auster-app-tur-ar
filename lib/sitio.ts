// Datos fijos del sitio. Se cambian acá y se vuelve a publicar.
export const sitio = {
  nombre: "Auster Viajes",
  url: "https://www.austerviajes.tur.ar",
  descripcion: "Paquetes, salidas grupales y viajes a medida por Argentina y el mundo.",
  whatsapp: "5491168615776",
  telefono: "+54 9 11 6861-5776",
  email: "contact@austerdmc.com",
  direccion: "Vallejos 4439, Ciudad Autónoma de Buenos Aires",
  legal: "DAGA TURISMO S.A. EVT Legajo 16.758, Disp. 861/2016",
};

/** Ficha de Auster Viajes en Google Maps */
export const GOOGLE_PLACE_ID = "ChIJ0yOMQNK3vJUR_zATKV_eBrg";

export const REGIONES = ["Argentina", "Europa", "Asia", "Caribe y Brasil", "Latinoamérica", "Norteamérica", "Oceanía"];
export const TIPOS = ["Paquetes", "Salidas grupales", "Deportes", "Eventos", "Recitales", "Exóticos", "Solo mujeres"];
export const ESTADOS = { nueva: "Nueva", en_curso: "En curso", cerrada: "Cerrada" } as const;

export const whatsapp = (texto: string) => `https://wa.me/${sitio.whatsapp}?text=${encodeURIComponent(texto)}`;
