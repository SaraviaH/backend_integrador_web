# MEMORY_BACKEND.md — Bitácora Técnica Back-end

* **Línea base:** `87/87` pruebas JUnit en verde (`BUILD SUCCESS`).
* **Estado final Gate 1:** `90/90` pruebas JUnit en verde (`0` failures, `0` errors, `0` skipped) incluyendo `AdminPanelControllerTest` y `ProviderProfileControllerTest` (`PUT /providers/me/profile`).
* **Reglas críticas de no-ruptura verificadas:**
  1. `AuditAspect` debe mantener `public AuditAspect() {}` para `AuditAspectTest`.
  2. `CambiarEstadoProductoDTO` debe mantener constructor de 1 argumento `(EstadoProducto estado)` para `AdminProductoControllerTest` y `AdminProductoServiceTest`.
  3. No modificar `POST /api/v1/auth/register-company` ni `POST /api/v1/providers/me/activate`.
  4. Completar los 4 archivos `0 bytes` en `modules/admin/{entity,repository}` en `Sprint-B02`.
