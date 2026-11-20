# BastianLab · Software a la medida + Landing pages

Sitio estático (HTML + CSS + JS, sin dependencias). Se publica arrastrando la carpeta (o el .zip descomprimido) a Netlify.

## Antes de publicar: 3 cambios obligatorios

1. **Número de WhatsApp**: busca y reemplaza `000000000000` en todos los archivos por tu número con código de país, sin `+` ni espacios (ej. `573001234567` o `5215512345678`). El valor principal está al inicio de `main.js`.
2. **Dominio**: si no usarás `www.bastianlab.com`, reemplaza ese texto en `index.html`, `robots.txt`, `sitemap.xml` y `netlify.toml`.
3. **Correo y redes**: el correo es `hola@bastianlab.com`; cámbialo si usarás otro. No hay enlace a Instagram: agrégalo en el pie de página (`index.html`) cuando tengas la cuenta.

## Marca

Logos, favicon e imagen para compartir vienen de la carpeta de marca BastianLabs (`img/`). Colores en `styles.css` (`:root`): tinta `#0A1222`, azul `#1F6FEB` / `#3D8BFF`, cian `#0891B2` / `#22D3EE`, claro `#E8F0FC`.

## Formulario de contactos (dónde se guardan los datos)

Los dos formularios (sección "Recibe tu cotización" y el cuadro de diálogo) usan **Netlify Forms**:

- Netlify los detecta solo al publicar. Ve a *Site configuration → Forms* y pulsa **Enable form detection**; luego vuelve a desplegar.
- Los contactos aparecen en *Forms* del panel de Netlify (nombre, correo, celular, interés, mensaje) y se pueden **descargar en CSV**.
- En *Forms → Form notifications* agrega tu correo para recibir un aviso por cada nuevo contacto.
- Plan gratis: 100 envíos al mes. Incluye filtro de spam (campo trampa "honeypot" + Akismet).
- Para tenerlos también en **Google Sheets**: en *Form notifications → Outgoing webhook* conecta un Zap de Zapier o un escenario de Make que agregue una fila en tu hoja.

## SEO incluido

- Título y meta descripción con palabras clave ("software a la medida", "landing page", "desarrollo web", "punto de venta para restaurantes").
- Un solo H1 y jerarquía H2/H3 correcta.
- URL canónica, `hreflang` es / es-CO / es-MX apuntando a la misma página (sin mostrar ningún país en el texto).
- Datos estructurados JSON-LD: ProfessionalService (con `areaServed` Colombia y México, invisible para el visitante), WebSite, SoftwareApplication (Restaurante POS) y FAQPage.
- Open Graph y Twitter Card con imagen 1200×630 (`img/og-image.png`).
- `robots.txt`, `sitemap.xml`, `site.webmanifest`, favicon, página 404 y política de privacidad.
- Sin frameworks: la página pesa muy poco, carga rápido y es 100 % adaptable a celulares.
- La invitación a dejar datos es discreta (no tapa la pantalla), porque Google penaliza los pop-ups intrusivos en celular.

## Después de publicar

1. Registrar el dominio en **Google Search Console** y enviar `sitemap.xml`.
2. Crear el perfil de **Google Business** (puedes marcarlo como "negocio de servicio sin dirección" para no mostrar ubicación).
3. Instalar **Google Analytics 4** o Google Tag Manager (el formulario ya envía el evento `lead_enviado` al `dataLayer`).
4. Publicar contenido en un blog (ej. "¿Cuánto cuesta una página web?") para atraer búsquedas.
