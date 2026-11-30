# 03. Catálogo Verificado de Endpoints REST y Rutas Angular

> Inventario extraído directamente de los controladores Java (`*Controller.java`) y de [`app.routes.ts`](../compunex-frontend/src/app/app.routes.ts).

---

## 1. Endpoints REST Back-end (`/api/v1`)

### A. Autenticación (`AuthController` — `/api/v1/auth`)
* `POST /api/v1/auth/login` — Autentica usuario y retorna JWT (`token`, `tipoToken`, `expiraEnSegundos`).
* `POST /api/v1/auth/register` — Registro estándar de comprador.
* `POST /api/v1/auth/register-company` — Registro corporativo de empresa/proveedor.
* `GET /api/v1/auth/me` — Información de sesión del usuario autenticado.
* `PATCH /api/v1/auth/password` — Actualización segura de contraseña.

### B. Catálogo Público y Categorías (`CategoriaController` / `ProductoPublicoController`)
* `GET /api/v1/categories` — Lista categorías activas de hardware.
* `GET /api/v1/categories/{id}` — Detalle de categoría y subcategorías.
* `GET /api/v1/products` — Catálogo público paginado con búsqueda y filtros.
* `GET /api/v1/products/{id}` — Ficha pública completa del producto.

### C. Perfiles y Productos de Proveedor (`ProviderProfileController` / `ProductoProveedorController` / `MediaController`)
* `GET /api/v1/providers/me/profile` — Perfil comercial del proveedor autenticado (`ROLE_PROVEEDOR`).
* `POST /api/v1/providers/me/activate` — Activa perfil proveedor desde cuenta autenticada.
* `GET /api/v1/providers/me/products` — Listado de productos propios del proveedor *(alias en español `/api/v1/proveedores/yo/productos`)*.
* `GET /api/v1/providers/me/products/{id}` — Detalle propio de producto.
* `POST /api/v1/providers/me/products` — Creación de producto B2B.
* `PUT /api/v1/providers/me/products/{id}` — Edición completa de producto.
* `PATCH /api/v1/providers/me/products/{id}/status` — Habilitar / deshabilitar producto propio.
* `DELETE /api/v1/providers/me/products/{id}` — Eliminación lógica de producto propio.
* `POST /api/v1/media/upload` — Subida multipart de imagen (`PROVEEDOR` o `ADMIN`).
* `GET /api/v1/media/files/{folder}/{filename}` — Lectura pública de archivo subido.

### D. Órdenes, Pasarela y Despacho (`OrderController` / `ProviderSalesController`)
* `POST /api/v1/orders/checkout` — Procesa compra B2B multi-proveedor (`Split Order`).
* `GET /api/v1/orders/me` — Historial de compras del usuario autenticado.
* `GET /api/v1/orders/me/{ordenId}` — Detalle de orden padre, subórdenes y comprobantes.
* `GET /api/v1/providers/me/sales` — Ventas recibidas del proveedor (`ROLE_PROVEEDOR`).
* `GET /api/v1/providers/me/sales/{subordenId}` — Detalle de suborden para despacho.
* `PATCH /api/v1/providers/me/sales/{subordenId}/status` — Transición de estado logístico (`EN_PREPARACION`, `DESPACHADO`, `ENTREGADO`).

### E. Panel Administrativo (`AdminPanelController` / `AdminProductoController` — `ROLE_ADMIN`)
* `GET /api/v1/admin/dashboard` — KPIs ejecutivos, series mensuales, categorías y top proveedores.
* `GET /api/v1/admin/providers` — Listado global de proveedores.
* `PATCH /api/v1/admin/providers/{id}/verify` — Verificación fiscal y marcado destacado.
* `GET /api/v1/admin/users` — Listado global de cuentas.
* `PATCH /api/v1/admin/users/{id}/status` — Activación / suspensión de cuentas no-admin.
* `GET /api/v1/admin/orders` — Listado consolidado de órdenes B2B.
* `GET /api/v1/admin/subscriptions` — Gestión de suscripciones SaaS SUNAT.
* `POST /api/v1/admin/subscriptions` — Asignación/actualización de plan SaaS.
* `GET /api/v1/admin/reports/executive.csv` — Reporte ejecutivo CSV.
* `GET /api/v1/admin/reports/orders.csv` — Reporte CSV de órdenes globales.
* `GET /api/v1/admin/reports/subscriptions.csv` — Reporte CSV de suscripciones SaaS.
* `GET /api/v1/admin/products` — Consulta global paginada de productos.
* `PATCH /api/v1/admin/products/{id}/status` — Moderación global de visibilidad (`ACTIVO`, `OCULTO_POR_ADMIN`, `DESHABILITADO_POR_PROVEEDOR`).

---

## 2. Mapa de Rutas Front-end Angular (`compunex-frontend`)

| Zona / Guard | Ruta | Vista / Componente |
| :--- | :--- | :--- |
| Pública | `/` | `HomeViewComponent` — Portada corporativa |
| Pública | `/categories`, `/catalog`, `/catalog/:id` | Exploración de categorías, catálogo B2B y ficha técnica |
| Pública | `/auth/login`, `/auth/registro-empresa` | Inicio de sesión JWT y registro corporativo |
| Pública | `/carrito`, `/terminos`, `/privacidad`, `/forbidden`, `/404`, `**` | Carrito, páginas legales, 403 y 404 |
| Comprador (`authGuard`) | `/checkout/datos-facturacion`, `/checkout/revision`, `/checkout/confirmacion` | Flujo de pago y generación *Split Order* |
| Comprador (`authGuard`) | `/pedidos/:id/comprobante`, `/cuenta/mis-compras`, `/cuenta/mis-compras/:id` | Comprobantes SUNAT general/por proveedor y trazabilidad |
| Comprador (`authGuard`) | `/cuenta/perfil`, `/cuenta/seguridad`, `/cuenta/activar-proveedor` | Perfil, cambio de clave y activación de proveedor |
| Proveedor (`ROLE_PROVEEDOR`) | `/panel/dashboard`, `/panel/profile`, `/panel/products`, `/panel/products/new`, `/panel/products/:id`, `/panel/products/:id/edit`, `/panel/sales`, `/panel/sales/:id` | Gestión comercial, catálogo propio y atención de despachos |
| **Administrador (`ROLE_ADMIN`)** | `/admin/dashboard`, `/admin/reports`, `/admin/subscriptions`, `/admin/products`, `/admin/providers`, `/admin/users`, `/admin/orders` | Consola ejecutiva, gráficas, reportes CSV/PDF, SaaS SUNAT, moderación y auditoría |
