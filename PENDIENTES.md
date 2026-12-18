# Registro de Pendientes y Operaciones Externas · RAÍZ

*Este documento resume las acciones operativas externas y validaciones finales fuera del repositorio estático.*

---

## 1. Despliegue del Worker aislado de consultas (`workers/consultas/`)
- [ ] Crear un Worker dedicado en Cloudflare (`raiz-consultas-api`) con credenciales propias (sin reutilizar llaves de Zite).
- [ ] Configurar `RATE_LIMIT_KV` y secretos vía `wrangler secret put`: `BREVO_API_KEY`, `TURNSTILE_SECRET_KEY`, `MAIL_TO` (`raiz@anatoliazapata.com`), `MAIL_FROM`, y listas operativas separadas de Brevo (`BREVO_LIST_*`).
- [ ] Verificar la entrega real en la bandeja de entrada de `raiz@anatoliazapata.com` tras el despliegue del Worker o activación del endpoint de recepción.
- [ ] Configurar en GitHub Actions / variables públicas de build únicamente: `VITE_CONSULTAS_API_URL` y `VITE_TURNSTILE_SITE_KEY` (nunca secretos en `VITE_*`).

## 2. Brevo CRM (Aislamiento y listas operativas)
- [ ] Confirmar en Brevo los IDs numéricos de listas operativas separadas (`LEAD_CLARIDAD`, `LEAD_VIAJE`, `LEAD_ORGANIZACION`, `LEAD_CONTACTO`, `MARKETING_OPT_IN`) sin tocar la Lista 3 (`Mapa RAÍZ`).
- [ ] Verificar que existan los atributos operativos mínimos (`NOMBRE`, `ORIGEN_WEB`, `FECHA_CONSULTA`, `POLITICA_VERSION`, `MARKETING_OPT_IN`, `MODO_ORGANIZACION`, `TAMANO_EQUIPO`, `ESTADO_CONSULTA`), sin enviar notas libres, respuestas privadas de Sesión de Claridad ni teléfono WhatsApp al CRM.

## 3. Seguridad y cabeceras HTTP en Cloudflare (`infra/cloudflare/`)
- [ ] Aplicar la regla de transformación descrita en `infra/cloudflare/README.md` y desplegar primero en modo `Content-Security-Policy-Report-Only` antes de activar bloqueo estricto.

## 4. Cumplimiento legal e identidad registral
- [ ] Consignar razón social y RUC definitivos en `src/pages/PoliticaPrivacidadPage.tsx` y `src/pages/LibroReclamacionesPage.tsx` cuando la titular los confirme.
- [ ] Enlazar el correlativo oficial del Libro de Reclamaciones virtual si se habilita backend certificado de expedientes.

## 5. Activos visuales y contenidos complementarios
- [x] Logotipo horizontal oficial, isotipo, fondos oficiales, retrato de Anatolia y videos oficiales con miniatura real implementados.
- [ ] Incorporar fotografías reales de talleres/organizaciones cuando se cuente con material definitivo para reemplazar imágenes complementarias.
