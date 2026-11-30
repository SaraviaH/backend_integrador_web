# MEMORY_GENERAL.md — Bitácora Viva de Fase 03 (Incremento Admin)

* **Rama activa:** `develop` (integrando incremento completo Fase 03 sin alterar configuración Render/Netlify/Enzonic).
* **Resultado verificado:** `90/90` tests JUnit pasando (`0` fallos, `0` errores, `0` omitidos) · `ng build` limpio (`0` errores, `0` warnings) · Colección Postman JSON validada · `Dockerfile`, `netlify.toml`, `environment.prod.ts` y `application.properties` 100% intactos.
* **Estado actual:** **Fase 03 completada (20/20 sprints)** — Gate 1 Back-end ✅ · Gate 2 Front-end ✅ · Listo para commit, push y despliegue en Render + Netlify.

## Registro de Decisiones Activas
1. **`P-ADM-03` (`/admin/subscriptions`) es estrictamente simulado:** sin integración real con SUNAT ni pasarela recurrente.
2. **Retrocompatibilidad estricta:** no modificar el flujo de `POST /api/v1/auth/register-company` ni `POST /api/v1/providers/me/activate`; conservar constructor vacío en `AuditAspect` y constructor de 1 argumento en `CambiarEstadoProductoDTO`.
3. **Limpieza inicial obligatoria en `Sprint-B02`:** completar los 4 archivos vacíos (`0 bytes`) presentes en `modules/admin/{entity,repository}`.
