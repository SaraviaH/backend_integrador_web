# 02. Diseño y Contratos JSON — Módulo Administrador Completo (COMPUNEX B2B)

> **Metodología:** `Metodologia_SDLC_GitFlow_IA` — **Fase 02 (Solo Diseño y Contratos JSON)**  
> **Rama de trabajo:** `edisonDev` *(solo documentación; sin cambios de código hasta aprobación)*  
> **Alcance:** Consolidación completa del **Módulo Administrador (`ROLE_ADMIN`)**: **15 pantallas totales** (**3 Dashboards de Viabilidad y Eficacia con 20 KPIs** + **12 pantallas de operación y gobierno**), **27 endpoints REST** y verificación de **11 tablas MySQL existentes + 3 tablas nuevas**.  
> **Nota de simulación (`P-ADM-03`):** El módulo de **Suscripciones SaaS SUNAT/GRE** se documenta y opera únicamente como **simulación comercial** (sin integración real con servidores de SUNAT ni cobro recurrente bancario real).

---

## 1. Referencia de la Arquitectura Actual (Vigente y Congelada)

* **Estilo:** Arquitectura Cliente–Servidor desacoplada vía REST JSON.
* **Back-end (`compunex-backend`):** Spring Boot `3.5.16` · Java `21` · Spring Security `6` + JWT (`JJWT 0.12.6`) · Spring Data JPA · Spring AOP (`AuditAspect`) · OpenAPI/Swagger.
  * Módulos actuales: `modules/{auth, perfiles, catalogo, media, ordenes, admin}` + `config`, `security`, `exception`.
  * Base de datos: **MySQL 8.0** (`localhost:3306/compunex_b2b`, usuario dedicado `compunex_app`).
* **Front-end (`compunex-frontend`):** Angular `18.2` (*Standalone Components* + Signals) · Tailwind CSS `3.4.19` · RxJS.
  * Protección: `roleGuard(['ROLE_ADMIN'])` en `/admin/*`, `authInterceptor` y `errorInterceptor`.
  * Sistema visual: Paleta COMPUNEX (`#04202E`, `#0A3C55`, `#1786B4`, `#4FB3DA`, `#F4F9FC` / `#061722`) + sidebar con `/images/sidebar-bg.jpg` y degradado.

---

## 2. Estructura de esta Carpeta (Fase 02 — Solo Diseño y Contratos)

| Archivo | Contenido |
| :--- | :--- |
| [`README.md`](README.md) | Índice maestro, arquitectura actual, resumen de bugs/brechas y alcance de las 15 pantallas (3 Dashboards). |
| [`02_Frontend/README.md`](02_Frontend/README.md) | **README Maestro de las 15 Pantallas del Administrador:** 3 Dashboards (`P-ADM-01A/B/C`) + 12 pantallas operativas, detalle funcional, Atomic Design y matriz explícita de **qué PUEDE hacer y qué NO PUEDE hacer**. |
| [`02_Frontend/CORRECCIONES_Y_MEJORAS_UI.md`](02_Frontend/CORRECCIONES_Y_MEJORAS_UI.md) | Catálogo completo de correcciones críticas, mejoras UX/UI sobre las pantallas existentes y lineamientos de las pantallas nuevas. |
| [`03_Base_de_Datos/VERIFICACION_TABLAS_Y_KPIS.md`](03_Base_de_Datos/VERIFICACION_TABLAS_Y_KPIS.md) | **Auditoría real de MySQL 8.0:** 11 tablas existentes verificadas, DDL de las 3 tablas faltantes (`solicitudes_proveedor`, `registros_auditoria`, `configuracion_plataforma`) y fórmula exacta de los **20 KPIs**. |
| [`05_Integracion_y_APIs/README.md`](05_Integracion_y_APIs/README.md) | Resumen de los **27 endpoints del Administrador**: vigentes, modificaciones y nuevos endpoints (incluyendo los 3 Dashboards). |
| [`05_Integracion_y_APIs/CONTRATOS_JSON.md`](05_Integracion_y_APIs/CONTRATOS_JSON.md) | **Contratos JSON congelados** (Request/Response exactos, validaciones, reglas de negocio y catálogo de errores). |
| [`AUDITORIA_COHERENCIA_Y_NO_RUPTURA.md`](AUDITORIA_COHERENCIA_Y_NO_RUPTURA.md) | **Quality Gate Fase 02 → Fase 03:** trazabilidad 100%, validación de 6 flujos críticos sin rupturas, alerta de archivos vacíos y orden seguro de implementación. |

---

## 3. Resumen de Correcciones y Nuevos Alcances del Administrador

### A. Bugs Reales Detectados en el Código Actual (Prioridad Crítica/Alta)

| ID | Severidad | Componente | Problema Detectado | Solución Diseñada |
| :---: | :---: | :--- | :--- | :--- |
| **ADM-BUG-01** | 🔴 Crítica | `AdminUsersComponent` ↔ `EstadoUsuario` | Envía `"SUSPENDIDO"`, pero `EstadoUsuario` solo acepta `ACTIVO`, `INACTIVO`, `BLOQUEADO`. | Alinear UI/contrato a `ACTIVO`, `INACTIVO`, `BLOQUEADO` + modal de motivo. |
| **ADM-BUG-02** | 🟠 Alta | `AdminPanelService.toggleVerificarProveedor` | Devuelve `totalProductos: 0` fijo al verificar/destacar proveedor. | Retornar conteo real de productos activos del proveedor. |
| **ADM-BUG-03** | 🟠 Alta | `AdminPanelService.guardarSuscripcion` | Activa `incluyeGuiaRemision = true` también en `PRO_FACTURACION`. | `PRO_FACTURACION` → `GRE: false`; `ENTERPRISE_SUNAT` → `GRE: true`. |

### B. Mejoras y Nuevas Pantallas Diseñadas (Expansión a 12 Pantallas)

| ID | Tipo | Pantalla / Módulo | Valor Funcional |
| :---: | :---: | :--- | :--- |
| **ADM-GAP-01** | Mejora | `P-ADM-04` Moderar Productos | Mostrar `proveedorRazonSocial`, agregar `motivo` opcional en moderación y filtros por categoría/estado. |
| **ADM-GAP-02** | Mejora | `P-ADM-03`, `05`, `06`, `07` | Barra de búsqueda rápida, filtros por estado/rol/plan y estados de carga por fila. |
| **ADM-NEW-01** | Nueva Pantalla | `P-ADM-08` Detalle de Orden (`/admin/orders/:id`) | Auditoría completa de Split Order, subórdenes por proveedor, ítems y descarga de comprobantes SUNAT. |
| **ADM-NEW-02** | Nueva Pantalla | `P-ADM-09` Ficha de Proveedor (`/admin/providers/:id`) | Perfil fiscal RUC, métricas comerciales del mayorista, estado SaaS y catálogo publicado. |
| **ADM-NEW-03** | Nueva Pantalla | `P-ADM-10` Categorías y Subcategorías (`/admin/categories`) | CRUD completo de taxonomía de hardware con protección contra borrado si existen productos activos. |
| **ADM-NEW-04** | Nueva Pantalla | `P-ADM-11` Bitácora de Auditoría (`/admin/audit`) | Consulta filtrable de `registros_auditoria` (`AuditAspect`) y exportación CSV de seguridad. |
| **ADM-NEW-05** | Nueva Pantalla | `P-ADM-12` Configuración Comercial (`/admin/settings`) | Gestión centralizada de comisión B2B (`3.5%`), IGV (`18%`), tipo de cambio y tarifas simuladas de planes SaaS. |
| **ADM-NEW-06** | Nueva Pantalla | `P-ADM-13` Aprobación de Nuevos Proveedores (`/admin/provider-applications`) | Bandeja de evaluación, aprobación o rechazo con motivo de empresas que solicitan convertirse en proveedor mayorista. |

---

## 4. Quality Gate (Paso a Fase 03 en `edisonDev`)

Este paquete es **estrictamente documentación de diseño y contratos**. Una vez que el usuario/PO apruebe qué alcance priorizar (correcciones `ADM-BUG-01..03`, mejoras `ADM-GAP-01..02` y cuáles de las 5 pantallas nuevas `ADM-NEW-01..05`), se pasará a Fase 03 en `edisonDev`.
