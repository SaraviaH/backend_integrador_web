# README de Pantallas — Módulo Administrador (`ROLE_ADMIN`)

> **Fase:** 02. Diseño (Frontend y Atomic Design)  
> **Ruta raíz:** `/admin` (protegida por `roleGuard(['ROLE_ADMIN'])`)  
> **Layout compartido:** `AdminLayoutComponent` + `AdminSidebarComponent` (paleta COMPUNEX modo claro/oscuro + fondo `/images/sidebar-bg.jpg` con degradado).

---

## 1. Mapa General de Pantallas del Administrador

| ID | Ruta Angular | Pantalla | Estado Actual | Propósito Principal |
| :---: | :--- | :--- | :---: | :--- |
| **P-ADM-01** | `/admin/dashboard` | **Dashboard y Gráficas** | ✅ Implementada | Monitoreo ejecutivo de KPIs (GMV, IGV, MoM, órdenes, SLA despacho, MRR/comisiones), gráficas SVG mensuales y por categoría, top proveedores y salud logística. |
| **P-ADM-02** | `/admin/reports` | **Centro de Reportes** | ✅ Implementada | Descarga de reportes ejecutivos, órdenes y suscripciones en CSV (Excel UTF-8), vista previa histórica de 6 meses e impresión/exportación PDF. |
| **P-ADM-03** | `/admin/subscriptions` | **Suscripciones SaaS** | 🟡 Ajustar regla GRE + filtros | Administración de planes de facturación SUNAT (`BASICO_CATALOGO`, `PRO_FACTURACION`, `ENTERPRISE_SUNAT`) y estados por proveedor. |
| **P-ADM-04** | `/admin/products` | **Moderar Productos** | 🟡 Falta proveedor + motivo | Búsqueda paginada global del catálogo y control de visibilidad (`ACTIVO`, `OCULTO_POR_ADMIN`, `DESHABILITADO_POR_PROVEEDOR`). |
| **P-ADM-05** | `/admin/providers` | **Proveedores** | 🟡 Corregir conteo + filtro | Directorio de empresas proveedoras con verificación fiscal (`verificado`) y posicionamiento (`destacado`). |
| **P-ADM-06** | `/admin/users` | **Usuarios** | 🔴 Corregir enum `BLOQUEADO` | Gestión global de cuentas (`ADMIN`, `PROVEEDOR`, `CLIENTE`), activación y bloqueo con motivo. |
| **P-ADM-07** | `/admin/orders` | **Órdenes Globales** | 🟡 Falta modal detalle + filtro | Auditoría consolidada de pedidos B2B, compradores RUC, método de pago, código de autorización y subórdenes. |
| **P-ADM-08** | `/admin/audit` *(opcional)* | **Bitácora de Auditoría** | ⬜ Propuesta | Consulta de eventos críticos registrados por `AuditAspect` (moderaciones, bloqueos, cambios de plan). |

---

## 2. Qué PUEDE Hacer y Qué NO PUEDE Hacer el Administrador

### ✅ Qué SÍ PUEDE hacer el Administrador (`ROLE_ADMIN`)
1. **Supervisión y Analítica:**
   - Consultar KPIs financieros y operativos globales (GMV, IGV, ticket promedio, tasa de entrega, tiempo promedio de despacho, MRR y comisión estimada `3.5%`).
   - Alternar gráficas entre evolución de **GMV & Órdenes** y **Despacho SLA (h)**, e inspeccionar participación por categoría.
   - Exportar reportes oficiales en **CSV** (`executive.csv`, `orders.csv`, `subscriptions.csv`) e imprimir resumen ejecutivo en **PDF**.
2. **Gobierno de Catálogo y Proveedores:**
   - Consultar todos los productos publicados de cualquier proveedor (excluyendo eliminados lógicos).
   - **Activar**, **Ocultar por administración (`OCULTO_POR_ADMIN`)** o **Deshabilitar** cualquier producto que incumpla políticas B2B.
   - **Verificar o revocar verificación fiscal** (`verificado`) y **Destacar o quitar destacado** (`destacado`) de proveedores mayoristas.
3. **Monetización SaaS SUNAT:**
   - Asignar o cambiar el plan de suscripción (`BASICO_CATALOGO`, `PRO_FACTURACION`, `ENTERPRISE_SUNAT`) y estado (`ACTIVA`, `PRUEBA`, `VENCIDA`, `CANCELADA`) de cualquier proveedor.
4. **Control de Accesos y Auditoría:**
   - Visualizar todos los usuarios registrados y **Activar / Bloquear / Inactivar** cuentas con rol `CLIENTE` o `PROVEEDOR` registrando motivo.
   - Auditar todas las órdenes globales, métodos de pago, códigos de autorización y detalle de subórdenes.

### ⛔ Qué NO PUEDE hacer el Administrador (Límites de Negocio y Seguridad)
1. **No opera como comprador ni vendedor comercial:**
   - No crea ni edita contenido comercial de productos de un proveedor (título, descripción, precio o imágenes pertenecen exclusivamente al dueño `ROLE_PROVEEDOR`).
   - No realiza compras ni entra al flujo de atención/despacho de subórdenes (`/panel/sales` es exclusivo de `ROLE_PROVEEDOR`).
2. **No destruye integridad contable ni histórica:**
   - **No elimina físicamente** órdenes, subórdenes, comprobantes SUNAT ni usuarios (solo aplica cambios de estado o bloqueo para preservar trazabilidad fiscal).
   - **No modifica montos, RUC ni ítems** de una orden ya emitida.
3. **Protección de seguridad y privilegios:**
   - **No puede bloquear ni suspender cuentas `ROLE_ADMIN`** (validado en cliente y en `AdminPanelService`).
   - **No puede leer contraseñas en texto plano** ni crear roles arbitrarios fuera del enum `RolUsuario`.
   - **No emite comprobantes SUNAT en nombre propio** desde `/admin` (solo habilita o revoca la capacidad SaaS del proveedor).

---

## 3. Detalle Pantalla por Pantalla

### P-ADM-01 · Dashboard y Gráficas (`/admin/dashboard`)
* **Consume:** `GET /api/v1/admin/dashboard` y `GET /api/v1/admin/reports/executive.csv`.
* **Bloques:** Hero con acciones rápidas (`Exportar CSV`, `Centro de Reportes`, `Actualizar KPIs`) · 4 KPI Cards · Gráfica SVG Mensual (`GMV & Órdenes` / `Despacho h`) · Donut de Categorías · Tabla Top Proveedores · Tarjetas de Estado Logístico, Métodos de Pago y Catálogo/Comunidad.
* **Estados UI:** Skeleton de carga (4 tarjetas), estado de error con botón *Reintentar*, estado vacío en tablas.

### P-ADM-02 · Centro de Reportes (`/admin/reports`)
* **Consume:** `GET /api/v1/admin/dashboard` y `GET /api/v1/admin/reports/{executive|orders|subscriptions}.csv`.
* **Bloques:** 3 tarjetas de descarga directa CSV con indicador de carga individual · Botón `Imprimir / Guardar PDF` · Tabla previa de Serie Histórica de 6 meses.

### P-ADM-03 · Suscripciones SaaS (`/admin/subscriptions`)
* **Consume:** `GET /api/v1/admin/subscriptions` y `POST /api/v1/admin/subscriptions`.
* **Bloques:** Resumen de MRR estimado · 3 tarjetas comparativas de planes (`Básico S/ 0`, `Pro S/ 149`, `Enterprise S/ 349`) · Tabla editable por proveedor (`Plan`, `Estado`, `Tarifa`, badges `SUNAT`/`GRE`, `Vencimiento`, botón `Guardar`).

### P-ADM-04 · Moderar Productos (`/admin/products`)
* **Consume:** `GET /api/v1/admin/products` y `PATCH /api/v1/admin/products/{id}/status`.
* **Bloques:** Buscador por título · Tabla `.b2b-table` paginada (`Producto`, `Proveedor`, `Formato/Lote`, `Categoría`, `Precio`, `Estado`, acciones `Activar` / `Ocultar` / `Deshabilitar`) · Paginador `Anterior / Siguiente`.

### P-ADM-05 · Proveedores (`/admin/providers`)
* **Consume:** `GET /api/v1/admin/providers` y `PATCH /api/v1/admin/providers/{id}/verify`.
* **Bloques:** Barra de búsqueda/filtro *(a agregar)* · Tabla `.b2b-table` (`Razón Social / Comercial`, `RUC`, `Ciudad`, `Productos`, badge `VERIFICADO/PENDIENTE`, badge `DESTACADO/ESTÁNDAR`, botones `Verificar/Revocar` y `Destacar/Quitar`).

### P-ADM-06 · Usuarios (`/admin/users`)
* **Consume:** `GET /api/v1/admin/users` y `PATCH /api/v1/admin/users/{id}/status`.
* **Bloques:** Barra de búsqueda + filtro por rol/estado *(a agregar)* · Tabla `.b2b-table` (`Usuario/Correo`, `Rol`, `Estado`, `Registro`, acción `Bloquear`/`Activar` con motivo; cuentas `ADMIN` muestran etiqueta `Protegido`).

### P-ADM-07 · Órdenes Globales (`/admin/orders`)
* **Consume:** `GET /api/v1/admin/orders` y *(a agregar)* `GET /api/v1/admin/orders/{ordenId}`.
* **Bloques:** Filtro por estado y buscador por código/RUC *(a agregar)* · Tabla `.b2b-table` (`Código`, `Comprador/RUC`, `Pago/Autorización`, `Subórdenes`, `Total`, `Estado`, `Fecha`, botón `Ver Detalle`).

---

## 4. Composición Atomic Design del Módulo Administrador

| Nivel | Piezas del Módulo Administrador |
| :--- | :--- |
| **Átomos** | Badges de estado (`ACTIVO`, `OCULTO_POR_ADMIN`, `BLOQUEADO`, `SUNAT ON`), botones primarios `#1786B4`, botones de alerta, inputs y selects COMPUNEX, iconos Heroicons SVG. |
| **Moléculas** | Tarjeta KPI individual (`AdminKpiCardsComponent`), breadcrumb de navegación, barra de búsqueda + filtro de estado, bloque de usuario `ROOT` en sidebar, `ThemeToggleComponent`. |
| **Organismos** | `AdminSidebarComponent`, `AdminSalesChartComponent`, `AdminCategoryChartComponent`, tablas `.b2b-table` con paginación y acciones en línea, modal de confirmación/motivo y drawer de detalle de orden. |
| **Plantillas** | `AdminLayoutComponent` (Sidebar `w-64` fija/drawer + Topbar `h-16` + `<main>` con contenedor `max-w-[1440px]`). |
| **Páginas** | `AdminDashboardComponent`, `AdminReportsComponent`, `AdminSubscriptionsComponent`, `AdminProductsComponent`, `AdminProvidersComponent`, `AdminUsersComponent`, `AdminOrdersComponent`. |
