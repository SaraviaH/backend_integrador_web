# SPEC — Sprint-B01: Correcciones Críticas del Back-end Admin (`ADM-BUG-01..03`)

## 1. Objetivo del Sprint
Resolver los 3 defectos reales detectados en la auditoría de Fase 02 sobre `AdminPanelService` sin alterar contratos de otros módulos.

## 2. Alcance
* **Incluido:**
  - `ADM-BUG-01`: Validar `EstadoUsuario` (`ACTIVO`, `INACTIVO`, `BLOQUEADO`) en `cambiarEstadoUsuario` devolviendo `400 Bad Request` claro ante valores inválidos (y manteniendo protección de `ADMIN`).
  - `ADM-BUG-02`: En `toggleVerificarProveedor`, devolver el conteo real de productos activos del proveedor (`totalProductos`) en lugar de `0`.
  - `ADM-BUG-03`: En `guardarSuscripcion` *(simulación comercial SaaS)*, corregir `PRO_FACTURACION` para establecer `incluyeFacturacionSunat = true` e `incluyeGuiaRemision = false` (`ENTERPRISE_SUNAT` mantiene ambos en `true`).
* **Fuera de alcance:** Nuevas tablas o endpoints nuevos.

## 3. Contratos y Clases Afectadas
* `AdminPanelService.java`, `AdminPanelControllerTest.java` (y tests unitarios de servicio).
* Endpoints: `PATCH /api/v1/admin/providers/{id}/verify`, `PATCH /api/v1/admin/users/{id}/status`, `POST /api/v1/admin/subscriptions`.

## 4. Escenarios Given-When-Then
* **E1 (`ADM-BUG-02`):** Dado un proveedor con `52` productos activos, cuando se ejecuta `PATCH /api/v1/admin/providers/1/verify`, entonces responde `200 OK` con `totalProductos: 52`.
* **E2 (`ADM-BUG-03`):** Dado un proveedor, cuando se asigna `plan: "PRO_FACTURACION"`, entonces responde `incluyeFacturacionSunat: true`, `incluyeGuiaRemision: false` y `precioMensual: 149.00`.
* **E3 (`ADM-BUG-01`):** Dado un usuario `CLIENTE`, cuando se envía `estado: "BLOQUEADO"`, entonces responde `200 OK`; cuando se envía un estado inexistente, responde `400 Bad Request`.

## 5. Definition of Done (DoD)
- [ ] Pruebas unitarias y MockMvc para `E1`, `E2` y `E3` en verde.
- [ ] Suite completa `.\mvnw.cmd test` 100% en verde (`0` regresiones).
- [ ] `MEMORY_BACKEND.md` actualizado.
