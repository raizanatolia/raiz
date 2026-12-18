# Cabeceras HTTP de Seguridad y CSP para Cloudflare (`https://anatoliazapata.com/`)

Dado que el sitio estático se publica en GitHub Pages (`dist/`) detrás de Cloudflare como proxy DNS/edge, las cabeceras HTTP de respuesta deben aplicarse en **Cloudflare Transform Rules (Modify Response Header)**. No confíes únicamente en etiquetas `<meta http-equiv>`, porque `frame-ancestors`, `X-Content-Type-Options` y los reportes CSP reales requieren cabeceras HTTP enviadas por el borde.

---

## Fase 1 · Observación en modo `Content-Security-Policy-Report-Only`

Activa primero la regla con la cabecera `Content-Security-Policy-Report-Only` (ver `_headers.report-only.example`) durante 7–14 días mientras navegas todas las páginas y validas tanto el sitio sin consentimiento como con **Analítica** y **Publicidad** activadas.

- Valida primero el sitio en modo `Content-Security-Policy-Report-Only` y verifica en consola de navegador que ni Turnstile ni el envío a `https://raiz-formularios.raizanatolia.workers.dev/v1/consultas` generen bloqueos CSP.
- Si decides habilitar reportes CSP, usa un endpoint dedicado sin PII antes de añadir la directiva `report-uri` / `report-to`.

---

## Fase 2 · Aplicación estricta (`Content-Security-Policy`)

Cuando la fase 1 no muestre bloqueos legítimos:

1. Reemplaza `Content-Security-Policy-Report-Only` por `Content-Security-Policy` usando `_headers.enforce.example`.
2. Configura las cabeceras complementarias en la misma Transform Rule de Cloudflare:
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
   - `X-Frame-Options: DENY` (respaldo heredado para `frame-ancestors 'none'`)
3. Activa **HSTS** solo cuando todos los subdominios de `anatoliazapata.com` usen HTTPS válido (`max-age=31536000; includeSubDomains`).

---

## Inventario exacto de orígenes permitidos en `anatoliazapata.com`

| Directiva | Orígenes incluidos | Motivo |
|---|---|---|
| `default-src` | `'self'` | Cierre por defecto |
| `base-uri` | `'self'` | Bloquea secuestro de URLs relativas (`<base>`) |
| `object-src` | `'none'` | Bloquea plugins heredados |
| `frame-ancestors` | `'none'` | Impide clickjacking en iframes externos |
| `script-src` | `'self' 'unsafe-inline' https://connect.facebook.net https://tracker.metricool.com https://challenges.cloudflare.com` | Bundle Vite, JSON-LD / Pixel solo con consentimiento y Turnstile (`'unsafe-inline'` revisable si se migran scripts inline) |
| `style-src` | `'self' 'unsafe-inline' https://fonts.googleapis.com` | CSS compilado y hojas de Google Fonts (`unsafe-inline` usado por Tailwind/Motion inline styles) |
| `font-src` | `'self' https://fonts.gstatic.com data:` | Cormorant Garamond y Manrope |
| `img-src` | `'self' data: https://res.cloudinary.com https://images.unsplash.com https://i.ytimg.com https://img.youtube.com https://www.facebook.com https://tracker.metricool.com` | Activos Cloudinary, Unsplash, miniaturas YouTube y beacons con consentimiento |
| `frame-src` | `https://www.youtube.com https://www.youtube-nocookie.com https://challenges.cloudflare.com` | Modales de video YouTube y widget Turnstile |
| `connect-src` | `'self' https://raiz-formularios.raizanatolia.workers.dev https://formsubmit.co https://connect.facebook.net https://tracker.metricool.com https://challenges.cloudflare.com` | Worker oficial `/v1/consultas`, respaldo legacy FormSubmit por ruta y trackers con opt-in |
| `form-action` | `'self' https://raiz-formularios.raizanatolia.workers.dev https://formsubmit.co` | Envío seguro sin redirecciones a terceros |

