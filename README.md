# Auster Viajes

Sitio público y panel de autogestión. Next.js, Postgres (Drizzle), Cloudinary, Vercel.

## Publicar en Vercel

1. En Vercel: **Add New > Project** e importá el repositorio. Todavía no toques **Deploy**, o dejá que falle: falta la base.
2. En el proyecto, **Storage > Create Database > Neon (Postgres)** y conectala. `DATABASE_URL` se completa sola.
3. En **Settings > Environment Variables** cargá:

| Variable | Valor |
| --- | --- |
| `ADMIN_EMAIL` | Email para entrar al panel |
| `ADMIN_PASSWORD` | Contraseña larga y única |
| `AUTH_SECRET` | Resultado de `openssl rand -hex 32` |
| `CLOUDINARY_CLOUD_NAME` | Nombre de tu nube en Cloudinary |
| `CLOUDINARY_API_KEY` | Cloudinary, Settings > API Keys |
| `CLOUDINARY_API_SECRET` | Cloudinary, Settings > API Keys |

4. **Deployments > Redeploy**. Las tablas y el contenido inicial se crean solos.
5. Entrá a `/admin` en la dirección `.vercel.app` y cargá los viajes.

Aviso por email de cada consulta (opcional): cuenta en resend.com con el dominio verificado, y las variables `RESEND_API_KEY`, `AVISOS_DESDE` (ej. `Auster Viajes <web@tudominio>`) y `AVISOS_PARA` (uno o más emails separados por coma).

## Cargar viajes desde una placa (opcional)

1. En platform.claude.com creá una cuenta, cargá crédito y fijá un límite de gasto mensual.
2. Creá una clave en API Keys.
3. En Vercel cargá `ANTHROPIC_API_KEY` y volvé a publicar.

En `/admin/tours/nuevo` se sube la placa y se completa el formulario. No publica nada: hay que revisar los datos y tocar Publicar. La placa no se guarda.

Para que también proponga portada y galería, creá una aplicación en unsplash.com/developers y cargá su Access Key como `UNSPLASH_ACCESS_KEY`. En modo Demo permite 50 consultas por hora, unas 7 placas. Las fotos se sirven desde Unsplash y el crédito al autor aparece solo en la página del viaje: son condiciones de Unsplash.

## Carrusel de reseñas de Google (opcional)

1. En console.cloud.google.com creá un proyecto y activá la facturación (Google la pide aunque no haya cargos).
2. Activá **Places API (New)**.
3. En **Credenciales** creá una clave de API y restringila a **Places API (New)**.
4. En Vercel cargá `GOOGLE_PLACES_API_KEY` y volvé a publicar.

Google entrega hasta 5 reseñas, las más relevantes, y no permite guardarlas: se piden en vivo. El sitio frena a las 32 consultas por día para no superar las 1.000 gratuitas del mes. Pasado el tope, o si Google falla, la sección no aparece ese día.

## Pasar el dominio

Hacelo al final, con los viajes ya cargados.

1. Guardá una copia completa del WordPress actual (archivos y base).
2. En Vercel, **Settings > Domains**, agregá `www.austerviajes.tur.ar` y `austerviajes.tur.ar`.
3. En el DNS del dominio cargá solo los registros que indique Vercel (A y CNAME). **No toques los registros MX ni TXT**: son los del correo.
4. El certificado SSL se emite solo.

Los viajes viven en `austerviajes.tur.ar/nombre-del-viaje`, igual que en WordPress. Si respetás la misma dirección (campo "Dirección en el sitio"), los enlaces viejos siguen funcionando.

## Contenido del inicio

Desde `/admin/contenido`: cotización del dólar, reseñas de Google, trayectoria, Quiénes somos, testimonios, preguntas frecuentes y fotos de destinos. Lo vacío no se muestra.

## Trabajar en tu máquina

    cp .env.example .env    # completar
    npm install
    npm run db:preparar
    npm run dev             # http://localhost:3000

Datos fijos (teléfono, email, dirección, legales, destinos y tipos): `lib/sitio.ts`.
Cambios de tablas: editar `lib/esquema.ts` y correr `npm run db:generar`.
