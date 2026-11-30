# 02. Diseño y Contratos JSON — Incremento Módulo Administrador (COMPUNEX B2B)

> **Metodología:** `Metodologia_SDLC_GitFlow_IA` — **Fase 02 (Solo Diseño y Contratos JSON)**  
> **Rama de trabajo:** `edisonDev`  
> **Alcance:** Cierre, correcciones de bugs y mejoras funcionales del **Módulo Administrador (`ROLE_ADMIN`)**.  
> **Nota:** La arquitectura base del proyecto ya está definida y congelada; este documento referencia la arquitectura actual sin reescribirla y concentra el diseño de pantallas, permisos (**qué puede y qué no puede hacer**) y contratos JSON.

---

## 1. Referencia de la Arquitectura Actual (Vigente)

* **Estilo:** Arquitectura Cliente–Servidor desacoplada vía REST JSON.
* **Back-end (`compunex-backend`):** Spring Boot `3.5.16` · Java `21` · Spring Security `6` + JWT (`JJWT 0.12.6`) · Spring Data JPA · Spring AOP (`AuditAspect`) · OpenAPI/Swagger.
  * Paquetes vigentes: `modules/{auth, perfiles, catalogo, media, ordenes, admin}` + `config`, `security`, `exception`.
  * Persistencia: **MySQL 8.0** (`localhost:3306/compunex_b2b`, usuario `compunex_app`).
* **Front-end (`compunex-frontend`):** Angular `18.2` (*Standalone Components* + Signals) · Tailwind CSS `3.4.19` · RxJS.
  * Protección de rutas: `roleGuard(['ROLE_ADMIN'])` en `/admin/*` + `authInterceptor` + `errorInterceptor`.
  * Diseño visual: Paleta oficial COMPUNEX (`#04202E`, `#0A3C55`, `#1786B4`, `#4FB3DA`, `#F4F9FC` / `#061722`) y menú lateral con imagen `/images/sidebar-bg.jpg` + degradado.

---

## 2. Estructura de esta Carpeta (Fase 02 — Solo Diseño y Contratos)

| Archivo | Propósito |
| :--- | :--- |
| [`README.md`](README.md) | Este índice: arquitectura actual, resumen de fallos detectados y plan de correcciones del Administrador. |
| [`02_Frontend/README.md`](02_Frontend/README.md) | **README Maestro de Pantallas del Administrador:** inventario completo de las 7 pantallas actuales (+ 1 propuesta), composición Atomic Design, estados UI y matriz explícita de **qué PUEDE hacer y qué NO PUEDE hacer** el Administrador. |
| [`02_Frontend/CORRECCIONES_Y_MEJORAS_UI.md`](02_Frontend/CORRECCIONES_Y_MEJORAS_UI.md) | Detalle de bugs detectados en el código actual de `/admin/*` y diseño de ajustes UX/UI pendientes. |
| [`05_Integracion_y_APIs/README.md`](05_Integracion_y_APIs/README.md) | Resumen ejecutivo de contratos REST, modificaciones requeridas a endpoints existentes y endpoints nuevos propuestos. |
| [`05_Integracion_y_APIs/CONTRATOS_JSON.md`](05_Integracion_y_APIs/CONTRATOS_JSON.md) | **Contratos JSON congelados** (Request/Response exactos, códigos HTTP, reglas de negocio y matriz RBAC). |

---

## 3. Hallazgos y Cosas que Faltan Corregir en el Administrador (Auditoría Real del Código)

| ID | Severidad | Componente | Problema Detectado en Código Actual | Corrección Diseñada en Fase 02 |
| :---: | :---: | :--- | :--- | :--- |
| **ADM-BUG-01** | 🔴 Crítica | `AdminUsersComponent` ↔ `EstadoUsuario` | El botón "Suspender" envía `estado: "SUSPENDIDO"`, pero `EstadoUsuario` solo define `ACTIVO`, `INACTIVO`, `BLOQUEADO` (falla con `IllegalArgumentException`). | Alinear UI y contrato a `ACTIVO` / `BLOQUEADO` (y `INACTIVO`) con modal de motivo obligatorio al bloquear. |
| **ADM-BUG-02** | 🟠 Alta | `AdminPanelService.toggleVerificarProveedor` | Al actualizar `verificado`/`destacado`, el DTO de respuesta devuelve `totalProductos: 0` fijo, borrando el contador real en la tabla hasta recargar. | Calcular el conteo real de productos activos del proveedor en la respuesta del `PATCH`. |
| **ADM-BUG-03** | 🟠 Alta | `AdminPanelService.guardarSuscripcion` | El plan `PRO_FACTURACION` marca `incluyeGuiaRemision = true` igual que `ENTERPRISE_SUNAT`, contradiciendo la diferenciación comercial de las tarjetas. | `PRO_FACTURACION` → `incluyeFacturacionSunat: true, incluyeGuiaRemision: false`; `ENTERPRISE_SUNAT` → ambos `true`. |
| **ADM-GAP-01** | 🟡 Media | `AdminProductoController` / `AdminProductsComponent` | `CambiarEstadoProductoDTO` no recibe `motivo` de moderación y la tabla no muestra qué proveedor publicó cada producto (`proveedorRazonSocial`). | Agregar campo opcional `motivo` en `PATCH /api/v1/admin/products/{id}/status` y exponer `proveedorRazonSocial` en el listado admin. |
| **ADM-GAP-02** | 🟡 Media | Pantallas `/admin/providers`, `/users`, `/orders`, `/subscriptions` | Carecen de barra de búsqueda rápida y filtro por estado/rol/plan en cliente. | Incorporar molécula reutilizable de barra de búsqueda + filtro por estado en cada tabla administrativa. |
| **ADM-GAP-03** | 🟡 Media | `/admin/orders` | Solo muestra resumen de filas; no permite inspeccionar subórdenes, comprobantes ni ítems de una orden. | Agregar `GET /api/v1/admin/orders/{ordenId}` + drawer/modal de detalle en `/admin/orders`. |
| **ADM-GAP-04** | 🟢 Mejora | Auditoría transversal (`AuditAspect`) | Las acciones ya se registran en auditoría, pero el Administrador no tiene vista para consultarlas. | *(Opcional)* Endpoint `GET /api/v1/admin/audit-logs` y pestaña/vista de Bitácora de Auditoría. |

---

## 4. Criterio de Paso a Fase 03 (`edisonDev`)

Antes de modificar el código de `edisonDev`, confirmar con el equipo/PO qué ítems de la tabla anterior entran en el cierre urgente:
1. **Obligatorios (bugs reales):** `ADM-BUG-01`, `ADM-BUG-02`, `ADM-BUG-03`.
2. **Recomendados (alto impacto en sustentación):** `ADM-GAP-01`, `ADM-GAP-02`, `ADM-GAP-03`.
3. **Opcional si hay tiempo:** `ADM-GAP-04` (Bitácora de Auditoría).
