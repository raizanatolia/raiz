# Servicio Worker de Consultas · RAÍZ (`workers/consultas`)

Cloudflare Worker en TypeScript desacoplado de GitHub Pages y completamente independiente de **Zite** (`https://cjyyftsgcb.zite.so/`).

## Endpoints

- `OPTIONS /v1/consultas`: Preflight CORS restringido a `ALLOWED_ORIGINS` (`https://anatoliazapata.com`, `https://www.anatoliazapata.com`).
- `POST /v1/consultas`: Recibe cualquiera de las 5 variantes de formulario del sitio (`persona`, `organizacion`, `viaje`, `contacto`, `claridad`), valida esquema, campos cerrados y longitudes, verifica Turnstile en servidor, aplica límite de frecuencia e idempotencia (`X-Idempotency-Key`), persiste el expediente completo en KV de forma independiente y envía el expediente privado por correo transaccional a `COMMERCIAL_TO_EMAIL` mientras sincroniza **únicamente metadatos operativos mínimos** en Brevo.
- `POST /v1/csp-report`: Receptor opcional sin datos personales para reportes CSP (descarta query strings y cookies, registra solo directiva y host bloqueado).

## Aislamiento estricto respecto a Zite y Lista 3

1. Este Worker usa su **propia clave API de Brevo** (`BREVO_API_KEY` configurada como secreto de Cloudflare), separada de Zite.
2. **Lista 3 (`Mapa RAÍZ · Seguimiento autorizado`) está bloqueada por código** (`BREVO_FORBIDDEN_LIST_IDS`): ningún formulario web añade contactos a la Lista 3 ni elimina la Lista 3 si el contacto ya pertenece a ella.
3. Si un contacto ya figura con `emailBlacklisted: true`, se preserva el bloqueo y no se activa consentimiento comercial.
4. No se envían a Brevo respuestas íntimas, mensajes abiertos, rango de inversión de Viaje RAÍZ ni teléfono/WhatsApp; esa información viaja únicamente al buzón privado de notificación y al respaldo KV cifrado de Cloudflare.

## Despliegue en Cloudflare

1. Crear el KV namespace operativo:
   ```bash
   cd workers/consultas
   npx wrangler kv namespace create CONSULTAS_KV
   ```
2. Copiar `wrangler.toml.example` a `wrangler.toml`, pegar el `id` del KV creado y completar los IDs numéricos reales de tus listas operativas en Brevo (`BREVO_LIST_PERSONAS`, `BREVO_LIST_ORGANIZACIONES`, `BREVO_LIST_VIAJE`, `BREVO_LIST_CONTACTO`, `BREVO_LIST_CLARIDAD`, `BREVO_LIST_MARKETING`) — **nunca uses el ID `3`**.
3. Cargar secretos en Cloudflare (nunca en el frontend ni en `.env` públicos):
   ```bash
   npx wrangler secret put BREVO_API_KEY
   npx wrangler secret put TURNSTILE_SECRET_KEY
   ```
4. Desplegar el Worker en un subdominio propio bajo la misma zona Cloudflare (por ejemplo `https://consultas.anatoliazapata.com` o el dominio `workers.dev` asignado):
   ```bash
   npm run typecheck
   npm test
   npx wrangler deploy
   ```
5. En el entorno de build del sitio estático (GitHub Actions Variables), definir únicamente las variables públicas:
   - `VITE_CONSULTAS_API_URL=https://consultas.anatoliazapata.com/v1/consultas`
   - `VITE_TURNSTILE_SITE_KEY=<tu-site-key-publica-de-turnstile>` (opcional; si no se define, ajustar `REQUIRE_TURNSTILE="false"` temporalmente hasta activarla).

## Pruebas locales

```bash
cd workers/consultas
npm run typecheck
npm test
```

## Vuelta atrás (Rollback inmediato)

1. Si necesitas revertir a FormSubmit en segundos sin reescribir código: elimina o deja vacía la variable pública `VITE_CONSULTAS_API_URL` en GitHub Actions y ejecuta un re-build (`workflow_dispatch`). El frontend usará automáticamente el canal heredado sin duplicar envíos.
2. En Cloudflare Workers: puedes ejecutar `npx wrangler rollback` o desactivar temporalmente la ruta personalizada del Worker desde **Workers & Pages → Settings → Domains & Routes**.
