-- Corrige las cifras de trayectoria sin tocar el resto del contenido
UPDATE "ajustes" SET "datos" = replace(replace("datos"::text, 'Más de 100 grupos', 'Más de 40 grupos'), 'Más de 1.000 pasajeros', 'Más de 600 pasajeros')::jsonb WHERE "id" = 1;
