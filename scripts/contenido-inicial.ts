// Viajes tomados de austerviajes.tur.ar en agosto de 2026. Entran como borrador
// porque sus fechas ya pasaron: sirven de base para cargar la temporada nueva.
import type { Ajustes, banners, tours } from "../lib/esquema";

const nube = "https://res.cloudinary.com/dk5t4izmf/image/upload";

export const ajustesIniciales: Ajustes = {
  cotizacion: null,
  resenas: { url: "https://maps.google.com/maps?cid=13260530653131387135", puntaje: "5,0", cantidad: "116" },
  cifras: ["Viajando desde 2016", "Más de 100 grupos", "Más de 1.000 pasajeros"],
  nosotros: {
    titulo: "Un equipo que viaja, no un buscador",
    texto: "Somos la división de viajes de Auster, un equipo de Buenos Aires que organiza viajes desde 2016. Armamos paquetes, salidas grupales y viajes a medida por Argentina y el mundo.\n\nTambién recibimos grupos en el país con Auster DMC y acompañamos giras y eventos deportivos con Auster Sports. Esa experiencia es la que ponemos en tu viaje.",
    foto: `${nube}/v1756505272/stadium_rpfmnl.jpg`,
  },
  destinos: { Argentina: `${nube}/v1757465528/salta_portada_uijpwi.jpg` },
  testimonios: [],
  preguntas: [
    { pregunta: "¿Cómo reservo un viaje?", respuesta: "Completá el formulario del viaje que te interesa o escribinos por WhatsApp. Te confirmamos disponibilidad y precio, y te explicamos cómo seguir. Consultar no te compromete a nada." },
    { pregunta: "¿Qué incluye el precio?", respuesta: "Cada viaje detalla qué incluye y qué no. Si algo no te queda claro, preguntanos antes de reservar." },
    { pregunta: "¿Puedo cambiar las fechas o el hotel?", respuesta: "En muchos viajes sí, según disponibilidad. Las salidas grupales tienen fecha fija. Contanos qué necesitás y te decimos qué alternativas hay." },
    { pregunta: "¿Arman viajes a medida?", respuesta: "Sí, para parejas, familias, amigos y grupos. Contanos destino, fechas y cuántos son." },
  ],
};

export const bannerInicial: typeof banners.$inferInsert = {
  titulo: "Elegí el destino. Del resto nos ocupamos nosotros.",
  bajada: "Paquetes, salidas grupales y viajes a medida por Argentina y el mundo.",
  imagen: `${nube}/v1756168883/calafate-main_jlfn7c.png`,
  botonTexto: "Ver viajes",
  botonUrl: "/viajes",
};

export const toursIniciales: (typeof tours.$inferInsert)[] = [
  {
    slug: "el-calafate-con-glaciar-perito-moreno",
    titulo: "El Calafate con Glaciar Perito Moreno",
    portada: `${nube}/v1756168883/calafate-main_jlfn7c.png`,
    fechaTexto: "Julio 2026, vacaciones de invierno",
    duracion: "4 días / 3 noches",
    resumen: "Vacaciones de invierno en El Calafate, con la excursión al glaciar incluida.",
    descripcion: "Vacaciones de invierno en El Calafate, con excursión al Glaciar Perito Moreno incluida.\n\nHotel previsto (o similar): Posada Los Álamos, hotel céntrico con piscina climatizada.",
    incluye: ["Aéreos con equipaje", "Hotel con desayuno", "Excursión Glaciar Perito Moreno", "Traslados", "Asistencia al viajero"],
    noIncluye: ["Propinas (choferes, guías, maleteros)", "Bebidas y/o alimentos no mencionados", "Gastos personales", "Excursiones opcionales o sugeridas"],
    precio: 835000, moneda: "ARS", regiones: ["Argentina"], tipos: ["Paquetes"], destacado: true,
  },
  {
    slug: "ski-2026-bariloche",
    titulo: "Ski 2026 en Bariloche",
    portada: `${nube}/v1756168062/bariloche-lakes_reymiz.png`,
    fechaTexto: "Julio y agosto 2026",
    duracion: "Desde 5 días / 4 noches",
    resumen: "Tres programas de nieve en Cerro Catedral, con pases incluidos.",
    descripcion: "Una propuesta para disfrutar el invierno y la nieve en Bariloche, con tres alternativas.\n\nMini Ski Week: 5 días / 4 noches, Hotel Tierra Gaucha, 3 días de Flexi Pass. Desde $ 1.675.000.\n\nExtra Ski Week: 6 días / 5 noches, Hotel Aconcagua, 4 días de Flexi Pass. Desde $ 2.130.000.\n\nSki Week: 8 días / 7 noches, Hotel Tierra Gaucha, 6 días de Flexi Pass. Desde $ 2.915.000.\n\nConsultar alternativas de hoteles y fechas.",
    incluye: ["Aéreos", "Traslados aeropuerto, hotel, aeropuerto", "Alojamiento con desayuno", "Asistencia médica", "Traslados hotel, Cerro Catedral, hotel", "Pases de ski Flexi Pass Cerro Catedral"],
    noIncluye: ["Propinas (choferes, maleteros)", "Bebidas y/o alimentos no mencionados", "Gastos personales", "Excursiones opcionales o sugeridas"],
    itinerarioUrl: "https://docs.google.com/document/d/1YzzYKJ12q16ON2fUgQfH5LdUAo_upckGgVQpL8MIkMU/edit?usp=sharing",
    precio: 1675000, moneda: "ARS", regiones: ["Argentina"], tipos: ["Paquetes"], destacado: true,
  },
  {
    slug: "finales-nations-championship-2026",
    titulo: "Finales Nations Championship 2026",
    fechaTexto: "25 al 30 de noviembre de 2026",
    duracion: "6 días / 5 noches",
    resumen: "Las finales en Twickenham, con entradas premium y acompañamiento de Auster.",
    descripcion: "Uno de los eventos más importantes del rugby internacional: las finales del Nations Championship en Twickenham, Londres, acompañado por el equipo de Auster.\n\nHotel previsto: Royal National Hotel. Aéreos opcionales desde USD 1.450.",
    incluye: ["Tickets en categoría premium", "Alojamiento con desayuno", "Evento de bienvenida Auster", "Traslados in/out", "Asistencia médica", "Acompañamiento y experiencia Auster"],
    noIncluye: ["Impuestos adicionales por pago en pesos", "Servicios no mencionados", "Gastos personales", "Excursiones opcionales o sugeridas"],
    precio: 1890, moneda: "USD", regiones: ["Europa"], tipos: ["Deportes"], destacado: true,
  },
  {
    slug: "islas-griegas-y-turquia",
    titulo: "Islas Griegas y Turquía",
    fechaTexto: "1 de octubre de 2026",
    duracion: "17 días / 15 noches",
    resumen: "De Estambul a Santorini, con guía de habla hispana y ferries incluidos.",
    descripcion: "Las islas griegas, con sus aguas cristalinas y pueblos blancos, junto a Turquía.\n\nRecorrido: Estambul, Ankara, Capadocia, Pamukkale, Kusadasi, Samos, Atenas, Mykonos y Santorini.\n\nVuelos internacionales por Turkish Airlines, guía profesional de habla hispana y asistencia al viajero 24/7.",
    incluye: ["Vuelos internacionales EZE / IST / EZE por Turkish Airlines", "Universal Assistance hasta 70 años (plan Excellence)", "8 noches de alojamiento en Turquía", "7 noches de alojamiento en Grecia", "Traslados y ferries entre islas", "Guía profesional de habla hispana"],
    noIncluye: ["Excursiones opcionales y gastos personales", "Propinas para conductores, guías y trasladistas", "Tasa de acomodación en hoteles de Grecia (se abona en el hotel)", "Impuestos adicionales por pagos en pesos"],
    itinerarioUrl: "https://drive.google.com/file/d/1vQspX6scGE5msT8o0hFWWARWk35PuWeS/view?usp=sharing",
    precio: 5760, moneda: "USD", regiones: ["Europa", "Asia"], tipos: ["Salidas grupales"],
  },
];
