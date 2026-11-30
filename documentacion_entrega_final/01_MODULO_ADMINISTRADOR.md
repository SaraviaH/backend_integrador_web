# 01. Módulo Administrador — Arquitectura Completa (Back-end + Front-end)

> **Rol requerido:** `ROLE_ADMIN` (`@PreAuthorize("hasRole('ADMIN')")` en Back-end y `roleGuard(['ROLE_ADMIN'])` en Front-end).  
> **Ruta raíz Front-end:** `/admin` (redirige a `/admin/dashboard`).  
> **Base API Back-end:** `/api/v1/admin` y `/api/v1/admin/products`.

---

## 1. Visión Funcional del Administrador en COMPUNEX B2B

El módulo administrativo permite al equipo gestor de COMPUNEX supervisar la operación comercial, financiera, logística y de cumplimiento del marketplace B2B en tiempo real:

1. **Dashboard Ejecutivo y Gráficas Interactivas (`/admin/dashboard`):**
   - KPIs globales: **GMV Plataforma (S/)**, variación mensual **MoM (%)**, **IGV recaudado SUNAT**, **Órdenes Totales / Pagadas**, **Ticket Promedio B2B**, **Tiempo Promedio de Despacho (h)**, **Tasa de Entrega (%)** e **Ingresos Plataforma** (`MRR SaaS + Comisión 3.5% sobre GMV`).
   - **Gráfica SVG combinada de Evolución Mensual (6 meses):** selector interactivo entre **GMV & Órdenes** y **Tiempo Promedio de Despacho SLA (h)** con detalle por mes al pasar el cursor.
   - **Gráfica Donut + Barras por Categoría de Hardware:** participación porcentual y facturación en soles por categoría (`Tarjetas Gráficas`, `Procesadores`, `Placas Madre`, `Fuentes de Poder`, `Memorias RAM`, `SSD`, etc.).
   - Ranking de **Top Proveedores por Volumen de Venta**, desglose de **Subórdenes por Estado**, **Métodos de Pago** y salud de **Catálogo & Comunidad**.
2. **Centro de Reportes y Exportación (`/admin/reports`):**
   - Descarga directa de 3 reportes **CSV codificados UTF-8 con BOM** listos para Microsoft Excel:
     - `compunex-reporte-ejecutivo.csv` (KPIs globales, serie mensual, categorías y top proveedores).
     - `compunex-ordenes-b2b.csv` (libro completo de órdenes, RUC comprador, método de pago y autorización).
     - `compunex-suscripciones-saas.csv` (padrón SaaS SUNAT y tarifas mensuales).
   - Impresión / exportación a **PDF** de la vista ejecutiva (`window.print()`) y tabla previa de los últimos 6 meses.
3. **Gestión de Suscripciones SaaS de Facturación Electrónica (`/admin/subscriptions`):**
   - Administración del modelo de ingresos recurrentes (**MRR**) ofreciendo facturación automatizada ante SUNAT y Guías de Remisión Transportista (**GRE**) a los proveedores:
     - `BASICO_CATALOGO`: **S/ 0.00 / mes** (solo vitrina B2B, sin emisión XML/GRE).
     - `PRO_FACTURACION`: **S/ 149.00 / mes** (Boletas/Facturas SUNAT PDF+XML y GRE).
     - `ENTERPRISE_SUNAT`: **S/ 349.00 / mes** (CPE ilimitado + GRE Transportista + integración ERP).
   - Cambio de plan y estado (`ACTIVA`, `PRUEBA`, `VENCIDA`, `CANCELADA`) persistido en tabla `suscripciones_proveedor`.
4. **Moderación Global de Productos (`/admin/products`):**
   - Búsqueda paginada en todo el catálogo sin restricción de proveedor (`?search=&page=0&size=12`).
   - Transiciones de estado administrativo: `ACTIVO`, `OCULTO_POR_ADMIN` y `DESHABILITADO_POR_PROVEEDOR`, con trazabilidad auditada (`@Auditable(accion = "ADMIN_PRODUCT_MODERATION")`).
5. **Directorio y Verificación de Proveedores (`/admin/providers`):**
   - Control de verificación fiscal (`verificado`) y posicionamiento comercial (`destacado`) para cada `PerfilProveedor`.
6. **Gestión de Cuentas y Accesos (`/admin/users`):**
   - Listado de cuentas registradas (`ADMIN`, `PROVEEDOR`, `CLIENTE`) con activación/suspensión (`ACTIVO` / `SUSPENDIDO`), protegiendo las cuentas `ADMIN` contra bloqueo accidental.
7. **Auditoría de Órdenes Globales (`/admin/orders`):**
   - Inspección consolidada de pedidos corporativos, RUC receptor, método de pago, código de autorización y cantidad de subórdenes generadas.

---

## 2. Arquitectura Front-end del Módulo Administrador (`Angular 18`)

Ubicación: `compunex-frontend/src/app/features/admin/`

```mermaid
flowchart TB
    Guard["roleGuard(['ROLE_ADMIN'])"] --> Layout["AdminLayoutComponent<br/>Header + ThemeToggle + ToastContainer"]
    Layout --> Sidebar["AdminSidebarComponent<br/>Fondo sidebar-bg.jpg + Degradado"]
    Layout --> Outlet["router-outlet (/admin/*)"]
    Outlet --> R1["/dashboard -> AdminDashboardComponent<br/>AdminKpiCards + AdminSalesChart + AdminCategoryChart"]
    Outlet --> R2["/reports -> AdminReportsComponent"]
    Outlet --> R3["/subscriptions -> AdminSubscriptionsComponent"]
    Outlet --> R4["/products -> AdminProductsComponent"]
    Outlet --> R5["/providers -> AdminProvidersComponent"]
    Outlet --> R6["/users -> AdminUsersComponent"]
    Outlet --> R7["/orders -> AdminOrdersComponent"]
    R1 & R2 & R3 & R4 & R5 & R6 & R7 --> Api["AdminApiService<br/>/api/v1/admin/*"]
```

### Componentes Implementados

| Archivo | Responsabilidad |
| :--- | :--- |
| `layout/admin-layout.component.ts` | Shell administrativo responsivo con barra superior (`h-16`), soporte modo claro/oscuro (`#F4F9FC` / `#061722`) y `<app-toast-container>`. |
| `layout/admin-sidebar.component.ts` | Menú lateral (`w-64`) con imagen atmosférica `/images/sidebar-bg.jpg`, degradado `#04202E -> #0A3C55`, iconos SVG Heroicons, perfil `ROOT` y cierre de sesión. |
| `dashboard/admin-dashboard.component.ts` | Contenedor de analítica ejecutiva, KPIs, gráficas SVG, top proveedores y desglose logístico/pagos. |
| `dashboard/components/admin-kpi-cards.component.ts` | 4 tarjetas KPI (GMV + variación MoM, Órdenes/Ticket, SLA Despacho/Entrega e Ingresos Totales Plataforma). |
| `dashboard/components/admin-sales-chart.component.ts` | Gráfica SVG interactiva con modo dual (`GMV & Órdenes` / `Despacho SLA`). |
| `dashboard/components/admin-category-chart.component.ts` | Gráfica Donut SVG + barras de participación por categoría. |
| `reports/admin-reports.component.ts` | Descarga de CSV para Excel, impresión PDF y tabla de evolución de 6 meses. |
| `subscriptions/admin-subscriptions.component.ts` | Gestión comercial de planes SaaS SUNAT por proveedor y cálculo en vivo de MRR. |
| `products/admin-products.component.ts` | Moderación paginada con búsqueda (`ACTIVO`, `OCULTO_POR_ADMIN`, `DESHABILITADO_POR_PROVEEDOR`). |
| `providers/admin-providers.component.ts` | Verificación fiscal y marcado de proveedores destacados. |
| `users/admin-users.component.ts` | Activación y suspensión de cuentas comprador/proveedor. |
| `orders/admin-orders.component.ts` | Auditoría global de órdenes y subórdenes del marketplace. |

---

## 3. Arquitectura Back-end del Módulo Administrador (`Spring Boot 3.5`)

Ubicación: `compunex-backend/src/main/java/com/compunex/b2b/modules/admin/` y `modules/catalogo/controller/AdminProductoController.java`

### Endpoints REST del Administrador (13 endpoints protegidos con JWT `ROLE_ADMIN`)

| Método | Ruta | Controlador | Descripción |
| :---: | :--- | :--- | :--- |
| `GET` | `/api/v1/admin/dashboard` | `AdminPanelController` | Retorna `AdminDashboardDTO` completo con KPIs, `ventasMensuales`, `ventasPorCategoria`, `topProveedores`, `subordenesPorEstado`, `ordenesPorMetodoPago` y métricas SaaS. |
| `GET` | `/api/v1/admin/providers` | `AdminPanelController` | Lista todos los perfiles de proveedor con su RUC, ciudad, estado de verificación y total de productos. |
| `PATCH` | `/api/v1/admin/providers/{id}/verify` | `AdminPanelController` | Actualiza `{ "verificado": boolean, "destacado": boolean }` de un proveedor. |
| `GET` | `/api/v1/admin/users` | `AdminPanelController` | Lista todos los usuarios ordenados por ID con rol, estado y fechas. |
| `PATCH` | `/api/v1/admin/users/{id}/status` | `AdminPanelController` | Cambia estado de usuario (`ACTIVO` / `SUSPENDIDO` / `BLOQUEADO`) con motivo; bloquea cambios sobre cuentas `ADMIN`. |
| `GET` | `/api/v1/admin/orders` | `AdminPanelController` | Lista todas las órdenes globales ordenadas de más reciente a más antigua. |
| `GET` | `/api/v1/admin/subscriptions` | `AdminPanelController` | Lista suscripciones SaaS por proveedor (deduplicando automáticamente registros iniciales). |
| `POST` | `/api/v1/admin/subscriptions` | `AdminPanelController` | Crea o actualiza `{ "proveedorId", "plan", "estado" }` recalculando tarifa mensual y banderas `incluyeFacturacionSunat` / `incluyeGuiaRemision`. |
| `GET` | `/api/v1/admin/reports/executive.csv` | `AdminPanelController` | Genera y descarga CSV UTF-8 BOM con KPIs, serie mensual, categorías y ranking de proveedores. |
| `GET` | `/api/v1/admin/reports/orders.csv` | `AdminPanelController` | Descarga libro de órdenes B2B en formato CSV. |
| `GET` | `/api/v1/admin/reports/subscriptions.csv` | `AdminPanelController` | Descarga reporte de suscripciones SaaS SUNAT en CSV. |
| `GET` | `/api/v1/admin/products` | `AdminProductoController` | Consulta paginada global (`?search=&page=0&size=12`) excluyendo `ELIMINADO_LOGICO`. |
| `PATCH` | `/api/v1/admin/products/{id}/status` | `AdminProductoController` | Modera el estado de cualquier producto (`{ "estado": "ACTIVO" \| "OCULTO_POR_ADMIN" \| "DESHABILITADO_POR_PROVEEDOR" }`). |

### Siembra Histórica Idempotente (`AdminAnalyticsSeeder`)

Para garantizar que el módulo administrativo cuente desde el primer arranque con métricas históricas consistentes en MySQL, `AdminAnalyticsSeeder` (`@Order(20)`) verifica si existen órdenes `ORD-HIST-2026-*`. En ausencia de ellas, inserta de forma idempotente 18 órdenes históricas distribuidas entre **6 meses** (`Jun` a `Nov`), 2 compradores B2B adicionales y el proveedor `MegaRedes & Servidores S.A.C.`, alimentando las series mensuales, categorías y cálculos de tiempos promedio de despacho.

---

## 4. Guion Rápido de Demostración para Sustentación (3 minutos)

1. **Login con redirección automática por rol:** Ingresar en `/auth/login` con `admin@compunex.com` / `AdminPassword2026!`; el sistema detecta `ROLE_ADMIN` en el JWT y redirige a `/admin/dashboard`.
2. **Explicación de KPIs y Gráficas:** Mostrar GMV, IGV SUNAT, tasa de entrega, tiempo promedio de despacho SLA (`Despacho (h)` en la gráfica mensual) y distribución por categorías en el Donut SVG.
3. **Modelo de Negocio SaaS (Suscripciones):** Ir a `/admin/subscriptions`, cambiar el plan de un proveedor a `ENTERPRISE_SUNAT`, pulsar **Guardar** y mostrar cómo actualiza las capacidades `SUNAT ON` / `GRE ON` y el **MRR**.
4. **Control de Plataforma y Exportación:** Moderar un producto en `/admin/products` (`Ocultar` -> `OCULTO_POR_ADMIN`) y descargar un reporte desde `/admin/reports` (`Descargar Ejecutivo (.csv)`).
