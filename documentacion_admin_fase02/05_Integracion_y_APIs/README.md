# 05. Integración e Interfaces — Resumen de Contratos del Administrador

> **Fase:** 02. Diseño (Solo Diseño y Contratos JSON)  
> **Base URL:** `http://localhost:8080/api/v1/admin`  
> **Autenticación obligatoria:** `Authorization: Bearer <JWT>` con rol `ROLE_ADMIN`.

---

## 1. Clasificación de Endpoints del Módulo Administrador

| Estado | Método y Ruta | Acción Requerida en Fase 03 |
| :---: | :--- | :--- |
| ✅ Vigente | `GET /api/v1/admin/dashboard` | Sin cambios estructurales. |
| ✅ Vigente | `GET /api/v1/admin/providers` | Sin cambios. |
| 🔧 Modificar | `PATCH /api/v1/admin/providers/{id}/verify` | Retornar `totalProductos` real en lugar de `0`. |
| ✅ Vigente | `GET /api/v1/admin/users` | Sin cambios. |
| 🔧 Alinear | `PATCH /api/v1/admin/users/{id}/status` | Validar/documentar enum exacto `ACTIVO \| INACTIVO \| BLOQUEADO` y corregir Front-end (`SUSPENDIDO` → `BLOQUEADO`). |
| ✅ Vigente | `GET /api/v1/admin/orders` | Sin cambios. |
| 🆕 Nuevo | `GET /api/v1/admin/orders/{ordenId}` | Exponer detalle completo de orden (subórdenes, proveedores, comprobantes e ítems) para el modal de auditoría. |
| ✅ Vigente | `GET /api/v1/admin/subscriptions` | Sin cambios. |
| 🔧 Modificar | `POST /api/v1/admin/subscriptions` | Ajustar `PRO_FACTURACION` → `incluyeGuiaRemision: false` y `ENTERPRISE_SUNAT` → `incluyeGuiaRemision: true`. |
| 🔧 Modificar | `GET /api/v1/admin/products` | Exponer `proveedorRazonSocial` en los ítems de catálogo para moderación administrativa. |
| 🔧 Modificar | `PATCH /api/v1/admin/products/{id}/status` | Aceptar campo opcional `motivo` en `CambiarEstadoProductoDTO` para registrarlo en auditoría. |
| ✅ Vigente | `GET /api/v1/admin/reports/executive.csv` | Sin cambios. |
| ✅ Vigente | `GET /api/v1/admin/reports/orders.csv` | Sin cambios. |
| ✅ Vigente | `GET /api/v1/admin/reports/subscriptions.csv` | Sin cambios. |
| 🆕 Opcional | `GET /api/v1/admin/audit-logs` | Consultar los últimos eventos registrados en `registros_auditoria`. |

---

## 2. Política de Compatibilidad y Errores

* **Convención de nombres:** `camelCase` en todos los DTOs JSON de Spring Boot y modelos TypeScript de Angular (consistente con la API ya desplegada).
* **Formato de fechas:** ISO-8601 UTC (`Instant`, ej. `"2026-11-30T16:40:00Z"`).
* **Códigos de error unificados (`GlobalExceptionHandler`):**
  * `400 Bad Request`: Enum inválido, validación `@Valid` o regla de negocio rechazada (ej. intentar bloquear una cuenta `ADMIN`).
  * `401 Unauthorized`: Token JWT ausente, malformado o expirado.
  * `403 Forbidden`: Token válido pero con rol `CLIENTE` o `PROVEEDOR`.
  * `404 Not Found`: Recurso inexistente (`proveedorId`, `usuarioId`, `ordenId`, `productoId`).

Ver esquemas JSON exactos en [`CONTRATOS_JSON.md`](CONTRATOS_JSON.md).
