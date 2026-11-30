# 05. Integración e Interfaces — Mapa Completo de APIs del Administrador (`27 Endpoints`)

> **Fase:** 02. Diseño (Solo Diseño y Contratos JSON)  
> **Base URL:** `http://localhost:8080/api/v1/admin`  
> **Seguridad:** `Authorization: Bearer <JWT>` obligatorio con `ROLE_ADMIN`.  
> **Nota:** Los endpoints de `subscriptions` (`#7`, `#8`) corresponden a **simulación comercial SaaS** (sin integración real con SUNAT ni pasarela real de cobros).

---

## 1. Inventario Completo de Endpoints (`13 Vigentes/Modificados` + `14 Nuevos`)

### A. Endpoints Existentes y Modificaciones Requeridas (`13`)

| # | Estado | Método y Ruta | Pantalla(s) | Cambio Requerido |
| :---: | :---: | :--- | :--- | :--- |
| 1 | ✅ Vigente | `GET /api/v1/admin/dashboard` | `P-ADM-01`, `02` | Sin cambios estructurales. |
| 2 | ✅ Vigente | `GET /api/v1/admin/providers` | `P-ADM-05` | Sin cambios. |
| 3 | 🔧 Modificar | `PATCH /api/v1/admin/providers/{id}/verify` | `P-ADM-05`, `09` | Retornar `totalProductos` real (`ADM-BUG-02`). |
| 4 | ✅ Vigente | `GET /api/v1/admin/users` | `P-ADM-06` | Sin cambios. |
| 5 | 🔧 Alinear | `PATCH /api/v1/admin/users/{id}/status` | `P-ADM-06` | Usar enum exacto `ACTIVO \| INACTIVO \| BLOQUEADO` (`ADM-BUG-01`). |
| 6 | ✅ Vigente | `GET /api/v1/admin/orders` | `P-ADM-07` | Sin cambios. |
| 7 | ✅ Vigente | `GET /api/v1/admin/subscriptions` | `P-ADM-03` | Sin cambios. |
| 8 | 🔧 Modificar | `POST /api/v1/admin/subscriptions` | `P-ADM-03` | `PRO_FACTURACION` → `incluyeGuiaRemision: false` (`ADM-BUG-03`). |
| 9 | 🔧 Modificar | `GET /api/v1/admin/products` | `P-ADM-04` | Exponer `proveedorRazonSocial` en ítems (`ADM-GAP-01`). |
| 10 | 🔧 Modificar | `PATCH /api/v1/admin/products/{id}/status` | `P-ADM-04`, `09` | Aceptar `motivo` opcional en request (`ADM-GAP-01`). |
| 11 | ✅ Vigente | `GET /api/v1/admin/reports/executive.csv` | `P-ADM-01`, `02` | Sin cambios. |
| 12 | ✅ Vigente | `GET /api/v1/admin/reports/orders.csv` | `P-ADM-02` | Sin cambios. |
| 13 | ✅ Vigente | `GET /api/v1/admin/reports/subscriptions.csv` | `P-ADM-02` | Sin cambios. |

### B. Nuevos Endpoints Diseñados para las 5 Pantallas Nuevas (`9`)

| # | Estado | Método y Ruta | Pantalla | Propósito |
| :---: | :---: | :--- | :---: | :--- |
| 14 | 🆕 Nuevo | `GET /api/v1/admin/orders/{ordenId}` | `P-ADM-08` | Detalle completo de orden, subórdenes, comprobantes e ítems. |
| 15 | 🆕 Nuevo | `GET /api/v1/admin/providers/{id}` | `P-ADM-09` | Ficha corporativa, KPIs del proveedor, plan SaaS y productos. |
| 16 | 🆕 Nuevo | `POST /api/v1/admin/categories` | `P-ADM-10` | Crear nueva categoría oficial de hardware y subcategorías. |
| 17 | 🆕 Nuevo | `PUT /api/v1/admin/categories/{id}` | `P-ADM-10` | Actualizar nombre, icono, descripción y subcategorías. |
| 18 | 🆕 Nuevo | `PATCH /api/v1/admin/categories/{id}/status` | `P-ADM-10` | Activar o desactivar categoría (`ACTIVA` / `INACTIVA`). |
| 19 | 🆕 Nuevo | `GET /api/v1/admin/audit-logs` | `P-ADM-11` | Consulta paginada y filtrable de `registros_auditoria`. |
| 20 | 🆕 Nuevo | `GET /api/v1/admin/reports/audit.csv` | `P-ADM-02`, `11` | Exportación CSV de la bitácora de auditoría. |
| 21 | 🆕 Nuevo | `GET /api/v1/admin/settings` | `P-ADM-12` | Leer parámetros comerciales globales de la plataforma. |
| 22 | 🆕 Nuevo | `PUT /api/v1/admin/settings` | `P-ADM-12` | Actualizar parámetros comerciales globales (comisión, IGV, tarifas SaaS simuladas). |
| 23 | 🆕 Nuevo | `GET /api/v1/admin/provider-applications` | `P-ADM-13` | Listar solicitudes de incorporación de nuevos proveedores filtrables por estado (`PENDIENTE`, `APROBADA`, `RECHAZADA`). |
| 24 | 🆕 Nuevo | `PATCH /api/v1/admin/provider-applications/{id}/approve` | `P-ADM-13` | Aprobar solicitud: habilita/verifica `PerfilProveedor` y asigna `ROLE_PROVEEDOR`. |
| 25 | 🆕 Nuevo | `PATCH /api/v1/admin/provider-applications/{id}/reject` | `P-ADM-13` | Rechazar solicitud registrando motivo obligatorio (`motivoRechazo`). |
| 26 | 🆕 Nuevo | `GET /api/v1/admin/dashboard/commercial` | `P-ADM-01B` | Analítica comercial: índice multi-proveedor, conversión, concentración Top 1/3, activación, rotación y aprobación de proveedores. |
| 27 | 🆕 Nuevo | `GET /api/v1/admin/dashboard/logistics` | `P-ADM-01C` | Analítica logística: SLA `<24h`, embudo de subórdenes, ranking de velocidad por proveedor y alertas de cuello de botella (`>24h/48h`). |

---

## 2. Convenciones Generales

* **Formato JSON:** `camelCase` en todos los DTOs Java y modelos TypeScript.
* **Fechas:** ISO-8601 UTC (`Instant`).
* **Paginación estándar:** `?page=0&size=12` retornando `{ contenido, pagina, tamano, totalElementos, totalPaginas, esUltima }`.
* Ver todos los payloads detallados en [`CONTRATOS_JSON.md`](CONTRATOS_JSON.md).
