# SPEC — Sprint-B07: Bitácora de Auditoría y Configuración Comercial

## 1. Objetivo del Sprint
Exponer los endpoints de consulta/exportación de `registros_auditoria` (`P-ADM-11`) y lectura/actualización de `configuracion_plataforma` (`P-ADM-12`).

## 2. Alcance
* **Incluido:**
  - `GET /api/v1/admin/audit-logs?accion=&usuario=&resultado=&page=0&size=20` (paginado descendente por timestamp).
  - `GET /api/v1/admin/reports/audit.csv` (CSV UTF-8 BOM descargable).
  - `GET /api/v1/admin/settings` (crea registro singleton `id = 1` con valores por defecto si no existe).
  - `PUT /api/v1/admin/settings` (valida rangos: `igvPorcentaje` 0–30, `comisionMarketplacePorcentaje` 0–20, `tipoCambioUsdPen > 0`, tarifas `>= 0`).
* **Fuera de alcance:** Modificación o borrado de registros de auditoría (inmutable).

## 3. Escenarios Given-When-Then
* **E1:** Dado eventos en `registros_auditoria`, cuando se llama `GET /api/v1/admin/audit-logs?accion=ADMIN_PRODUCT_MODERATION`, entonces retorna página filtrada con `200 OK`.
* **E2:** Dado `PUT /api/v1/admin/settings` con `igvPorcentaje: 18.0, comisionMarketplacePorcentaje: 4.0`, entonces persiste y retorna `200 OK`; con `igvPorcentaje: -5` retorna `400 Bad Request`.
* **E3:** Dado `GET /api/v1/admin/reports/audit.csv`, entonces retorna `Content-Type: text/csv; charset=UTF-8` y cabecera `Content-Disposition: attachment`.

## 4. Definition of Done (DoD)
- [ ] Tests JUnit de validación, filtros y CSV en verde.
- [ ] `.\mvnw.cmd test` 100% en verde.
