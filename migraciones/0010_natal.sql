-- Flyer Natal 2027. Foto: Pedro Menezes / Unsplash. Después se edita desde el panel.
INSERT INTO "tours" ("slug","titulo","resumen","descripcion","regiones","tipos","fecha_texto","duracion","precio","moneda","precio_nota","opciones","incluye","portada","publicado","mostrar_hasta") VALUES
('natal', 'Natal, Brasil', 'Siete noches en Natal con desayuno, aéreos de JetSMART y traslados.', 'Una semana de playa en Natal, en el nordeste de Brasil, saliendo desde Buenos Aires.

Alojamiento en el Aram Natal Mar Hotel, con desayuno. Hay dos fechas de salida, cada una con su tarifa.', ARRAY['Caribe y Brasil'], ARRAY['Paquetes'], '15 y 22 de febrero de 2027', '7 noches', 1230, 'USD', 'por persona en base doble', '[{"nombre": "Salida 15 de febrero", "detalle": "Aram Natal Mar Hotel, con desayuno", "precio": 1270}, {"nombre": "Salida 22 de febrero", "detalle": "Aram Natal Mar Hotel, con desayuno", "precio": 1230}]'::jsonb, ARRAY['Aéreos con JetSMART desde Buenos Aires', '7 noches en Aram Natal Mar Hotel', 'Desayuno', 'Traslados'], 'https://res.cloudinary.com/dk5t4izmf/image/upload/auster-viajes/stock-natal.jpg', true, '2027-02-21')
ON CONFLICT ("slug") DO NOTHING;
