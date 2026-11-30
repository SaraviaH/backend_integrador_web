# MEMORY_GENERAL.md — Bitácora Viva de Fase 03 (Incremento Admin)

* **Rama activa:** `edisonDev` (commits locales únicamente hasta autorización de push).
* **Base de partida verificada:** `87/87` tests JUnit pasando · `ng build` limpio · `MySQL80` activo en `localhost:3306/compunex_b2b`.
* **Estado actual:** Planificación de **19 Sprints** completa (`8` Back-end + `10` Front-end + `1` E2E). Listo para ejecutar `Sprint-B01` y `Sprint-F01`.

## Registro de Decisiones Activas
1. **`P-ADM-03` (`/admin/subscriptions`) es estrictamente simulado:** sin integración real con SUNAT ni pasarela recurrente.
2. **Retrocompatibilidad estricta:** no modificar el flujo de `POST /api/v1/auth/register-company` ni `POST /api/v1/providers/me/activate`; conservar constructor vacío en `AuditAspect` y constructor de 1 argumento en `CambiarEstadoProductoDTO`.
3. **Limpieza inicial obligatoria en `Sprint-B02`:** completar los 4 archivos vacíos (`0 bytes`) presentes en `modules/admin/{entity,repository}`.
