-- Carga puntual del viaje "Ellas a Miami" (corre una sola vez; después se edita desde el panel)
INSERT INTO "tours" ("slug", "titulo", "resumen", "descripcion", "regiones", "tipos", "fecha_texto", "duracion", "precio", "moneda", "incluye", "portada", "publicado", "mostrar_hasta")
VALUES (
  'ellas-a-miami',
  'Ellas a Miami',
  'Salida grupal solo mujeres: playa, city tour y compras, con coordinadora.',
  E'Una salida grupal solo para mujeres, desde Buenos Aires, para disfrutar Miami entre playa, paseos y compras.\n\nExperiencias: Miami Beach, city tour, Dolphin Mall y Sawgrass Mills Outlet.\n\nAlojamiento en el Holiday Inn Miami Beach Oceanfront.\n\nPrecio por pasajera en base doble.',
  ARRAY['Norteamérica'], ARRAY['Salidas grupales', 'Solo mujeres'],
  '1 al 10 de mayo de 2027', '10 días / 7 noches', 3800, 'USD',
  ARRAY['Vuelos con American Airlines', '7 noches en Holiday Inn Miami Beach Oceanfront', 'Desayunos y servicio de playa', 'Traslados privados y tours de compras', 'Coordinadora y asistencia al viajero'],
  'https://res.cloudinary.com/dk5t4izmf/image/upload/auster-viajes/ellas-a-miami.jpg',
  true, '2027-04-30'
) ON CONFLICT ("slug") DO NOTHING;
