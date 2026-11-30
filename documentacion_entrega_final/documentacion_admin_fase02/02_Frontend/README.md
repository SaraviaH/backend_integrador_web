# README Maestro de Pantallas — Módulo Administrador (`15 Pantallas / 3 Dashboards`)

> **Fase:** 02. Diseño (Frontend y Atomic Design)  
> **Ruta raíz:** `/admin` (protegida por `roleGuard(['ROLE_ADMIN'])`)  
> **Shell compartido:** `AdminLayoutComponent` + `AdminSidebarComponent` (sidebar con `/images/sidebar-bg.jpg` + degradado `#04202E -> #0A3C55`, topbar `h-16` con `ThemeToggleComponent` y `ToastContainerComponent`).

---

## 1. Inventario Completo de Pantallas del Administrador (`15`)

| # | Código | Ruta Angular | Pantalla | Estado |
| :---: | :---: | :--- | :--- | :---: |
| **1** | `P-ADM-01A` | `/admin/dashboard` | **Dashboard Ejecutivo y Viabilidad** *(KPIs 1–6)* | ✅ Implementada *(ampliar con recompra y tendencia)* |
| **2** | `P-ADM-01B` | `/admin/dashboard/commercial` | **Dashboard Comercial, *Split Order* y Oferta** *(KPIs 7–10, 16–20)* | 🆕 Diseñada (Nuevo Dashboard) |
| **3** | `P-ADM-01C` | `/admin/dashboard/logistics` | **Dashboard Logístico y Cumplimiento SLA** *(KPIs 11–15)* | 🆕 Diseñada (Nuevo Dashboard) |
| **4** | `P-ADM-02` | `/admin/reports` | **Centro de Reportes** | ✅ Implementada *(con mejoras diseñadas)* |
| **5** | `P-ADM-03` | `/admin/subscriptions` | **Suscripciones SaaS (Simulado)** | 🔧 Implementada *(solo simulación comercial SUNAT/GRE + filtros; no integración real)* |
| **6** | `P-ADM-04` | `/admin/products` | **Moderar Productos** | 🔧 Implementada *(agregar proveedor + motivo)* |
| **7** | `P-ADM-05` | `/admin/providers` | **Directorio de Proveedores** | 🔧 Implementada *(corregir conteo + filtros)* |
| **8** | `P-ADM-06` | `/admin/users` | **Gestión de Usuarios** | 🔴 Implementada *(corregir enum `BLOQUEADO`)* |
| **9** | `P-ADM-07` | `/admin/orders` | **Órdenes Globales** | 🔧 Implementada *(filtros + enlace a detalle)* |
| **10** | `P-ADM-08` | `/admin/orders/:id` | **Detalle de Orden y Split Order** | 🆕 Diseñada (Nueva) |
| **11** | `P-ADM-09` | `/admin/providers/:id` | **Ficha Corporativa de Proveedor** | 🆕 Diseñada (Nueva) |
| **12** | `P-ADM-10` | `/admin/categories` | **Categorías y Subcategorías** | 🆕 Diseñada (Nueva) |
| **13** | `P-ADM-11` | `/admin/audit` | **Bitácora de Auditoría y Seguridad** | 🆕 Diseñada (Nueva) |
| **14** | `P-ADM-12` | `/admin/settings` | **Configuración Comercial de Plataforma** | 🆕 Diseñada (Nueva) |
| **15** | `P-ADM-13` | `/admin/provider-applications` | **Aprobación de Nuevos Proveedores** | 🆕 Diseñada (Nueva) |

---

## 2. Matriz Global: Qué PUEDE Hacer y Qué NO PUEDE Hacer el Administrador

### ✅ Qué SÍ PUEDE hacer el Administrador (`ROLE_ADMIN`)
1. **Analítica y Reportes:**
   - Consultar KPIs globales (GMV, IGV, variación MoM, ticket promedio, tasa de entrega, tiempo promedio de despacho SLA, MRR SaaS y comisión estimada).
   - Filtrar y exportar reportes oficiales en **CSV (UTF-8 Excel)** y generar versión imprimible **PDF**.
2. **Gobierno de Catálogo y Taxonomía:**
   - Buscar y revisar todos los productos publicados de cualquier proveedor.
   - Cambiar visibilidad administrativa (`ACTIVO`, `OCULTO_POR_ADMIN`, `DESHABILITADO_POR_PROVEEDOR`) registrando motivo de moderación.
   - Crear, editar y activar/desactivar **categorías y subcategorías** oficiales de hardware.
3. **Gestión de Proveedores y Monetización SaaS:**
   - Inspeccionar la ficha fiscal y desempeño comercial de cada proveedor mayorista.
   - Verificar o revocar verificación (`verificado`) y destacar o quitar destacado (`destacado`).
   - Asignar y cambiar planes SaaS (`BASICO_CATALOGO`, `PRO_FACTURACION`, `ENTERPRISE_SUNAT`) y estados (`ACTIVA`, `PRUEBA`, `VENCIDA`, `CANCELADA`).
4. **Control de Usuarios, Órdenes y Seguridad:**
   - Activar, inactivar o bloquear cuentas `CLIENTE` y `PROVEEDOR` registrando motivo.
   - Auditar órdenes globales, subórdenes divididas por proveedor, ítems y comprobantes SUNAT emitidos.
   - Consultar la bitácora de auditoría (`registros_auditoria`) y configurar parámetros comerciales globales (comisión, IGV, tipo de cambio, tarifas de planes).

### ⛔ Qué NO PUEDE hacer el Administrador (Límites de Negocio y Seguridad)
1. **Separación de roles comerciales:**
   - **No crea ni edita contenido comercial de productos de un proveedor** (título, descripción, precio unitario o fotos son propiedad exclusiva de `ROLE_PROVEEDOR`).
   - **No compra en el checkout ni despacha subórdenes** (el despacho es exclusivo del proveedor en `/panel/sales`).
2. **Integridad fiscal y contable inmutable:**
   - **No elimina físicamente** órdenes, subórdenes, comprobantes SUNAT, registros de auditoría ni usuarios históricos.
   - **No altera montos, RUC ni cantidades** de una orden o factura ya emitida.
   - **No elimina una categoría** si tiene productos activos vinculados (solo puede desactivarla tras reasignación).
3. **Protección de seguridad:**
   - **No puede bloquear, inactivar ni eliminar cuentas `ROLE_ADMIN`** (invariante reforzada en Back-end y Front-end).
   - **No visualiza contraseñas en texto plano** ni emite facturas SUNAT a nombre de terceros desde la consola admin.

---

## 3. Especificación Pantalla por Pantalla (`P-ADM-01` a `P-ADM-12`)

### `P-ADM-01A` · Dashboard Ejecutivo y Viabilidad (`/admin/dashboard`)
* **APIs:** `GET /api/v1/admin/dashboard`, `GET /api/v1/admin/reports/executive.csv`.
* **KPIs cubiertos (1–6):** GMV Total y Mensual (S/), Crecimiento MoM (%), Cantidad de Compras (Totales/Pagadas), Ticket Promedio B2B (AOV), **Tasa de Recompra / Retención de Compradores (%)** y Proyección de Ingresos Plataforma (`Comisión 3.5% + MRR SaaS simulado`).
* **Widgets:** Tabs de navegación rápida entre los 3 Dashboards (`Ejecutivo`, `Comercial & Split Order`, `Logística & SLA`) · 4+2 KPI Cards · Gráfica SVG de Evolución Mensual (6 meses) · Top Proveedores · Resumen de Catálogo y Comunidad.
* **Puede hacer:** Actualizar KPIs, alternar periodos/vistas de gráficas, descargar CSV ejecutivo y saltar a los otros dashboards.
* **No puede hacer:** Editar métricas manualmente ni alterar cifras históricas.

### `P-ADM-01B` · Dashboard Comercial, *Split Order* y Salud de Oferta (`/admin/dashboard/commercial`) *(🆕 Nuevo)*
* **APIs:** `GET /api/v1/admin/dashboard/commercial`.
* **KPIs cubiertos (7–10, 16–20):** Índice Multi-Proveedor (`subórdenes/orden` y `% compras ≥ 2 proveedores`), Tasa de Éxito de Pago vs Cancelación (%), Preferencia de Métodos de Pago (%), Volumen de Comprobantes e IGV Recaudado, **Concentración de Ventas (Top 1 / Top 3 %)** con alerta de riesgo si `Top 1 > 80%`, Tasa de Activación de Proveedores (%), Rotación de Catálogo (%), Calidad/Moderación (%) y Tasa de Aprobación de Nuevos Proveedores (%).
* **Widgets:** Tarjetas de eficacia *Split Order* · Donut SVG de Categorías Líderes · Gráfica de barras de Métodos de Pago · Indicador semáforo de Concentración de Proveedores · Tabla de rotación por categoría.
* **Puede hacer:** Analizar viabilidad de la propuesta multi-proveedor, detectar concentración de oferta y auditar rotación de categorías.
* **No puede hacer:** Modificar transacciones ni alterar porcentajes calculados.

### `P-ADM-01C` · Dashboard Logístico y Cumplimiento SLA (`/admin/dashboard/logistics`) *(🆕 Nuevo)*
* **APIs:** `GET /api/v1/admin/dashboard/logistics`.
* **KPIs cubiertos (11–15):** Tiempo Promedio de Despacho (Lead Time en horas), Tasa de Entrega Exitosa (%), **Cumplimiento SLA `< 24h` (%)**, Alertas de Cuello de Botella (subórdenes en `PENDIENTE_DESPACHO`/`EN_PREPARACION` con `> 24h` y `> 48h`) y Ranking de Desempeño Logístico por Proveedor.
* **Widgets:** 4 KPI Cards SLA · Gráfica de tendencia mensual de horas de despacho · Embudo visual de estados de subórdenes · Tabla de **Subórdenes Retrasadas** con enlace directo a `/admin/orders/:id` · Tabla comparativa de velocidad por proveedor.
* **Puede hacer:** Identificar proveedores lentos y cuellos de botella operativos en tiempo real.
* **No puede hacer:** Despachar ni cambiar el estado de una suborden (acción exclusiva del proveedor).

### `P-ADM-02` · Centro de Reportes (`/admin/reports`)
* **APIs:** `GET /api/v1/admin/dashboard`, `GET /api/v1/admin/reports/{executive|orders|subscriptions|audit}.csv`.
* **Contenido:** Filtros opcionales de periodo *(mejora)* · Tarjetas de descarga CSV (`Ejecutivo`, `Órdenes B2B`, `Suscripciones SaaS`, `Auditoría`) · Botón `Imprimir / Guardar PDF` · Tabla previa histórica de 6 meses.
* **Puede hacer:** Exportar archivos CSV compatibles con Excel e imprimir reporte gerencial PDF.
* **No puede hacer:** Modificar datos desde la vista de reportes.

### `P-ADM-03` · Suscripciones SaaS — Simulación Comercial (`/admin/subscriptions`)
* **Alcance explícito:** **Módulo estrictamente simulado** (no implementa integración real con SUNAT ni pasarela real de suscripciones recurrentes). Sirve para demostrar el modelo de negocio SaaS y la proyección de MRR.
* **APIs:** `GET /api/v1/admin/subscriptions`, `POST /api/v1/admin/subscriptions`.
* **Contenido:** Indicador MRR simulado · 3 tarjetas comparativas de planes (`Básico S/ 0`, `Pro S/ 149`, `Enterprise S/ 349`) · Filtro por plan/estado *(mejora)* · Tabla editable por proveedor (`Plan`, `Estado`, `Tarifa`, badges simulados `SUNAT`/`GRE`, `Vencimiento`, botón `Guardar`).
* **Puede hacer:** Simular asignación/cambio de plan y estado comercial del proveedor.
* **No puede hacer:** Ejecutar cobros reales con tarjeta, emitir comprobantes ante SUNAT real ni eliminar historial de suscripciones.

### `P-ADM-04` · Moderar Productos (`/admin/products`)
* **APIs:** `GET /api/v1/admin/products`, `PATCH /api/v1/admin/products/{id}/status`.
* **Contenido:** Buscador por título + filtros por categoría y estado *(mejora)* · Tabla paginada con columna `Proveedor` *(mejora)*, `Formato/Lote`, `Categoría`, `Precio`, `Estado` y botones `Activar`, `Ocultar` (con modal de motivo) y `Deshabilitar`.
* **Puede hacer:** Ocultar, deshabilitar o reactivar cualquier publicación del catálogo.
* **No puede hacer:** Editar precio, stock, imágenes ni descripción del producto (pertenece al proveedor).

### `P-ADM-05` · Directorio de Proveedores (`/admin/providers`)
* **APIs:** `GET /api/v1/admin/providers`, `PATCH /api/v1/admin/providers/{id}/verify`.
* **Contenido:** Buscador por Razón Social / RUC + filtro (`Todos`, `Verificados`, `Pendientes`) *(mejora)* · Tabla `.b2b-table` con conteo real de productos, badges `VERIFICADO`/`DESTACADO`, acciones rápidas y botón `Ver Ficha` → `/admin/providers/:id`.
* **Puede hacer:** Verificar/revocar RUC, destacar/quitar destacado y abrir la ficha corporativa del proveedor.
* **No puede hacer:** Eliminar perfiles de proveedor con historial comercial ni alterar su RUC fiscal.

### `P-ADM-06` · Gestión de Usuarios (`/admin/users`)
* **APIs:** `GET /api/v1/admin/users`, `PATCH /api/v1/admin/users/{id}/status`.
* **Contenido:** Buscador por nombre/correo + filtros por rol y estado *(mejora)* · Tabla `.b2b-table` con badges `ACTIVO`/`INACTIVO`/`BLOQUEADO` y modal de motivo para bloquear o reactivar cuentas no-admin.
* **Puede hacer:** Activar, inactivar o bloquear cuentas `CLIENTE` y `PROVEEDOR` registrando motivo.
* **No puede hacer:** Bloquear cuentas `ADMIN`, ver contraseñas ni cambiar roles arbitrariamente.

### `P-ADM-07` · Órdenes Globales (`/admin/orders`)
* **APIs:** `GET /api/v1/admin/orders`.
* **Contenido:** Buscador por código de orden / RUC + filtro por estado y método de pago *(mejora)* · Tabla `.b2b-table` con total, subórdenes, autorización de pago y botón `Ver Detalle` → `/admin/orders/:id`.
* **Puede hacer:** Consultar y filtrar el libro completo de órdenes B2B y navegar al detalle.
* **No puede hacer:** Cancelar ni modificar montos o despachos de órdenes pagadas.

### `P-ADM-08` · Detalle de Orden y Split Order (`/admin/orders/:id`) *(🆕 Nueva)*
* **APIs:** `GET /api/v1/admin/orders/{ordenId}`.
* **Contenido:** Encabezado con código de orden, estado y fecha · Tarjeta de datos fiscales del comprador (RUC, razón social, dirección) y pago (método + código de autorización) · Acordeón/tarjetas de cada **Suborden por Proveedor** con número de comprobante SUNAT, estado logístico, tabla de ítems, subtotal/IGV/total y acceso de lectura al comprobante.
* **Puede hacer:** Auditar de extremo a extremo la división *Split Order* y descargar/ver comprobantes emitidos.
* **No puede hacer:** Cambiar el estado de despacho de una suborden (exclusivo del proveedor) ni editar ítems.

### `P-ADM-09` · Ficha Corporativa de Proveedor (`/admin/providers/:id`) *(🆕 Nueva)*
* **APIs:** `GET /api/v1/admin/providers/{id}`, `PATCH /api/v1/admin/providers/{id}/verify`.
* **Contenido:** Cabecera con razón social, nombre comercial, RUC, ciudad, calificación y badges · Tarjeta de **Plan SaaS vigente** (enlace rápido a `/admin/subscriptions`) · 3 mini-KPIs del proveedor (GMV acumulado, subórdenes entregadas, SLA promedio en horas) · Tabla de productos publicados por ese proveedor con acceso directo a moderación.
* **Puede hacer:** Revisar desempeño integral del proveedor, verificar/destacar y moderar sus productos.
* **No puede hacer:** Editar el branding, política comercial o datos privados del proveedor.

### `P-ADM-10` · Gestión de Categorías y Subcategorías (`/admin/categories`) *(🆕 Nueva)*
* **APIs:** `GET /api/v1/categories`, `POST /api/v1/admin/categories`, `PUT /api/v1/admin/categories/{id}`, `PATCH /api/v1/admin/categories/{id}/status`.
* **Contenido:** Grid/tabla de categorías de hardware (`id` slug, nombre, icono, descripción, total de productos, estado `ACTIVA`/`INACTIVA`) · Modal de creación/edición de categoría y gestión de sus subcategorías.
* **Puede hacer:** Crear categorías oficiales, editar nombre/descripción/subcategorías y activar o desactivar categorías.
* **No puede hacer:** Eliminar físicamente una categoría que tenga productos activos asociados.

### `P-ADM-11` · Bitácora de Auditoría y Seguridad (`/admin/audit`) *(🆕 Nueva)*
* **APIs:** `GET /api/v1/admin/audit-logs`, `GET /api/v1/admin/reports/audit.csv`.
* **Contenido:** Filtros por acción (`ADMIN_PRODUCT_MODERATION`, `ORDER_CHECKOUT_SPLIT`, `ADMIN_USER_STATUS`, `ADMIN_SUBSCRIPTION_UPDATE`), usuario, resultado (`OK`/`ERROR`) y rango de fechas · Tabla cronológica `.b2b-table` paginada con timestamp, IP, usuario, acción, método, resultado y duración en ms.
* **Puede hacer:** Consultar, filtrar y exportar eventos de auditoría para trazabilidad y cumplimiento.
* **No puede hacer:** Editar, ocultar ni borrar registros de auditoría (inmutable por diseño).

### `P-ADM-12` · Configuración Comercial de Plataforma (`/admin/settings`) *(🆕 Nueva)*
* **APIs:** `GET /api/v1/admin/settings`, `PUT /api/v1/admin/settings`.
* **Contenido:** Formulario reactivo agrupado en 3 tarjetas: (1) Parámetros Fiscales y Financieros (IGV `%`, comisión marketplace `%`, tipo de cambio USD→PEN), (2) Tarifas Oficiales Simuladas de Planes SaaS (`BASICO_CATALOGO`, `PRO_FACTURACION`, `ENTERPRISE_SUNAT`), (3) Operación del Portal (mensaje de aviso global / modo mantenimiento informativo).
* **Puede hacer:** Actualizar parámetros comerciales de referencia para nuevos cálculos y simulaciones.
* **No puede hacer:** Alterar retroactivamente órdenes o facturas ya emitidas ni modificar secretos JWT o credenciales de BD.

### `P-ADM-13` · Aprobación de Nuevos Proveedores (`/admin/provider-applications`) *(🆕 Nueva)*
* **APIs:** `GET /api/v1/admin/provider-applications`, `PATCH /api/v1/admin/provider-applications/{id}/approve`, `PATCH /api/v1/admin/provider-applications/{id}/reject`.
* **Contenido:** Tabs/filtros por estado (`PENDIENTE`, `APROBADA`, `RECHAZADA`) con contador de pendientes · Tarjetas o tabla `.b2b-table` de empresas postulantes mostrando Razón Social, Nombre Comercial, RUC, ciudad, dirección, teléfono, correo corporativo, años en el mercado y fecha de solicitud · Botones `Aprobar` (con confirmación) y `Rechazar` (abriendo modal con motivo obligatorio).
* **Puede hacer:** Evaluar postulaciones de nuevas empresas mayoristas, aprobarlas (habilitando su `PerfilProveedor` verificado y rol `ROLE_PROVEEDOR`) o rechazarlas dejando constancia del motivo.
* **No puede hacer:** Aprobar una solicitud con RUC ya registrado por otro proveedor activo, modificar los datos fiscales declarados por el postulante ni eliminar físicamente el historial de solicitudes.

---

## 4. Composición Atomic Design Compartida (`Admin`)

| Nivel | Piezas del Módulo Administrador |
| :--- | :--- |
| **Átomos** | Badges semánticos (`ACTIVO`, `OCULTO_POR_ADMIN`, `BLOQUEADO`, `VERIFICADO`, `PENDIENTE`, `APROBADA`, `RECHAZADA`, `SUNAT ON`), botones COMPUNEX (`#1786B4`), inputs/selects con focus ring, iconos SVG Heroicons. |
| **Moléculas** | `AdminFilterBarComponent` *(reutilizable: búsqueda + selects de filtro)*, `AdminConfirmReasonModalComponent` *(modal con motivo para bloqueos/moderación/rechazos)*, tarjetas KPI, breadcrumbs, `ThemeToggleComponent`. |
| **Organismos** | `AdminSidebarComponent`, `AdminSalesChartComponent`, `AdminCategoryChartComponent`, tablas `.b2b-table` paginadas, bandeja de solicitudes de proveedores, paneles de detalle de orden y proveedor, formulario de configuración comercial. |
| **Plantillas** | `AdminLayoutComponent` (Sidebar `w-64` fija/drawer + Topbar `h-16` + `<main max-w-[1440px]>`). |
| **Páginas** | Las **13 pantallas** (`P-ADM-01` a `P-ADM-13`). |
