# BACKLOG_GENERAL.md — Tablero Macro de Sprints (Solo Incremento Admin)

> **Fase:** 03 · Construcción y Desarrollo (`edisonDev`)  
> **Alcance:** 19 Sprints granulares (**8 Back-end** + **10 Front-end** + **1 Integración E2E**) cubriendo únicamente lo que falta del Módulo Administrador según [`CONTRATOS_JSON.md`](../documentacion_admin_fase02/05_Integracion_y_APIs/CONTRATOS_JSON.md).

---

## 1. Flujo de Ejecución Paralela (Back-end ↔ Front-end)

```mermaid
flowchart TD
    F2["✅ Fase 02 Congelada<br/>15 Pantallas · 20 KPIs · 27 Endpoints"] --> PAR{"Bifurcación Paralela en edisonDev"}
    PAR --> B["⚙️ Pista Back-end (8 Sprints)<br/>B01 Bugs → B02 Tablas → B03 Prod/Cat → B04 Detalles<br/>→ B05 Aprobación Prov → B06 Dashboards → B07 Audit/Config → Gate 1"]
    PAR --> F["🎨 Pista Front-end (10 Sprints)<br/>F01 Contratos/Moléculas → F02 Bugs/Filtros → F03 Dash Ejec<br/>→ F04 Dash Com → F05 Dash Log → F06 Detalles → F07 Cat<br/>→ F08 Aprobación → F09 Audit/Config → Gate 2"]
    B --> E2E["🔌 Sprint-G_Final_Admin_E2E<br/>Integración Real + Cero Regresiones"]
    F --> E2E
```

---

## 2. Tablero Macro de Pistas

### Pista 1 · Back-end (`01_Backend/.sprints/`)

| Sprint | Entregable Clave | Dependencia | Estado | SPEC |
| :---: | :--- | :---: | :---: | :--- |
| **Sprint-B01** | Correcciones críticas (`ADM-BUG-01..03`) + JUnit | Fase 02 | ⬜ Pendiente | [`SPEC.md`](01_Backend/.sprints/Sprint-B01_Correcciones_Criticas_Admin/SPEC.md) |
| **Sprint-B02** | 3 Entidades/Tablas nuevas + `motivo_moderacion` + `AuditAspect` retrocompatible | `B01` | ⬜ Pendiente | [`SPEC.md`](01_Backend/.sprints/Sprint-B02_Entidades_Nuevas_y_Persistencia/SPEC.md) |
| **Sprint-B03** | Moderación productos (`proveedorRazonSocial` + `motivo`) + CRUD Categorías Admin | `B02` | ⬜ Pendiente | [`SPEC.md`](01_Backend/.sprints/Sprint-B03_Moderacion_Productos_y_Categorias_CRUD/SPEC.md) |
| **Sprint-B04** | Endpoints de Detalle: `GET /admin/orders/{id}` y `GET /admin/providers/{id}` | `B01` | ⬜ Pendiente | [`SPEC.md`](01_Backend/.sprints/Sprint-B04_Detalle_Orden_y_Ficha_Proveedor/SPEC.md) |
| **Sprint-B05** | Flujo de Aprobación de Nuevos Proveedores (`/admin/provider-applications/**`) + seeder | `B02` | ⬜ Pendiente | [`SPEC.md`](01_Backend/.sprints/Sprint-B05_Aprobacion_Nuevos_Proveedores/SPEC.md) |
| **Sprint-B06** | Dashboards Analíticos: `recompra`, `/dashboard/commercial` y `/dashboard/logistics` (20 KPIs) | `B05` | ⬜ Pendiente | [`SPEC.md`](01_Backend/.sprints/Sprint-B06_Dashboards_Comercial_y_Logistica/SPEC.md) |
| **Sprint-B07** | Bitácora `/admin/audit-logs`, `/reports/audit.csv` y `/admin/settings` | `B02` | ⬜ Pendiente | [`SPEC.md`](01_Backend/.sprints/Sprint-B07_Auditoria_y_Configuracion_Plataforma/SPEC.md) |
| **Sprint-B_Audit** | **Gate 1 Back-end:** `mvnw.cmd test` 100% verde + verificación 27 endpoints | `B01..B07` | ⬜ Pendiente | [`SPEC.md`](01_Backend/.sprints/Sprint-B_Audit_Gate1/SPEC.md) |

### Pista 2 · Front-end (`02_Frontend/.sprints/`)

| Sprint | Entregable Clave | Dependencia | Estado | SPEC |
| :---: | :--- | :---: | :---: | :--- |
| **Sprint-F01** | Contratos TS en `AdminApiService` + `AdminFilterBar` + `AdminConfirmReasonModal` + Sidebar agrupado | Fase 02 | ⬜ Pendiente | [`SPEC.md`](02_Frontend/.sprints/Sprint-F01_Contratos_TS_y_Moleculas_Compartidas/SPEC.md) |
| **Sprint-F02** | Corrección `BLOQUEADO` (`P-ADM-06`), `GRE` (`P-ADM-03`), `Proveedor/Motivo` (`P-ADM-04`) y filtros (`P-ADM-03..07`) | `F01` | ⬜ Pendiente | [`SPEC.md`](02_Frontend/.sprints/Sprint-F02_Correcciones_Criticas_UI_Admin/SPEC.md) |
| **Sprint-F03** | Mejoras `P-ADM-01A` Dashboard Ejecutivo (Tasa de Recompra + tabs a los 3 dashboards) | `F01` | ⬜ Pendiente | [`SPEC.md`](02_Frontend/.sprints/Sprint-F03_Dashboard_Ejecutivo_y_Tabs_Navegacion/SPEC.md) |
| **Sprint-F04** | Nuevo Dashboard `P-ADM-01B` Comercial y *Split Order* (`/admin/dashboard/commercial`) | `F03` | ⬜ Pendiente | [`SPEC.md`](02_Frontend/.sprints/Sprint-F04_Dashboard_Comercial_SplitOrder/SPEC.md) |
| **Sprint-F05** | Nuevo Dashboard `P-ADM-01C` Logística y SLA (`/admin/dashboard/logistics`) | `F03` | ⬜ Pendiente | [`SPEC.md`](02_Frontend/.sprints/Sprint-F05_Dashboard_Logistico_SLA/SPEC.md) |
| **Sprint-F06** | Nuevas Pantallas `P-ADM-08` Detalle de Orden y `P-ADM-09` Ficha de Proveedor | `F02` | ⬜ Pendiente | [`SPEC.md`](02_Frontend/.sprints/Sprint-F06_Detalle_Orden_y_Ficha_Proveedor/SPEC.md) |
| **Sprint-F07** | Nueva Pantalla `P-ADM-10` Gestión de Categorías y Subcategorías (`/admin/categories`) | `F01` | ⬜ Pendiente | [`SPEC.md`](02_Frontend/.sprints/Sprint-F07_Gestion_Categorias_Subcategorias/SPEC.md) |
| **Sprint-F08** | Nueva Pantalla `P-ADM-13` Aprobación de Nuevos Proveedores (`/admin/provider-applications`) | `F01` | ⬜ Pendiente | [`SPEC.md`](02_Frontend/.sprints/Sprint-F08_Aprobacion_Nuevos_Proveedores/SPEC.md) |
| **Sprint-F09** | Nuevas Pantallas `P-ADM-11` Auditoría (`/admin/audit`), `P-ADM-12` Configuración (`/admin/settings`) + CSV auditoría en `P-ADM-02` | `F01` | ⬜ Pendiente | [`SPEC.md`](02_Frontend/.sprints/Sprint-F09_Auditoria_y_Configuracion_Plataforma/SPEC.md) |
| **Sprint-F_Audit** | **Gate 2 Front-end:** `ng build` 0 errores + 15/15 pantallas validadas (claro/oscuro/responsive) | `F01..F09` | ⬜ Pendiente | [`SPEC.md`](02_Frontend/.sprints/Sprint-F_Audit_Gate2/SPEC.md) |

### Convergencia y Cierre General (`.sprints_generales/`)

| Sprint | Entregable Clave | Dependencia | Estado | SPEC |
| :---: | :--- | :---: | :---: | :--- |
| **Sprint-G01** | Cierre Sistema General: perfiles `dev`/`prod`, `README.md` MySQL, `PUT /providers/me/profile` y Postman | Ninguna | ⬜ Pendiente | [`SPEC.md`](.sprints_generales/Sprint-G01_Cierre_Sistema_General/SPEC.md) |
| **Sprint-G_Final** | Integración E2E Front Real ↔ Back Real ↔ MySQL + Smoke Tests de 15 pantallas + Cero Regresiones | `G01` + `Gate 1` + `Gate 2` | ⬜ Pendiente | [`SPEC.md`](.sprints_generales/Sprint-G_Final_Admin_E2E/SPEC.md) |
