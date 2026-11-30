# BACKLOG_BACKEND.md — Pista Back-end (8 Sprints)

| Sprint | Objetivo | Endpoints / Tablas | Estado | SPEC |
| :---: | :--- | :--- | :---: | :--- |
| **Sprint-B01** | Corregir `ADM-BUG-01..03` (`EstadoUsuario`, `totalProductos`, `PRO_FACTURACION` sin GRE) | `PATCH /providers/{id}/verify`, `PATCH /users/{id}/status`, `POST /subscriptions` | ⬜ | [`SPEC.md`](.sprints/Sprint-B01_Correcciones_Criticas_Admin/SPEC.md) |
| **Sprint-B02** | Crear 3 entidades/tablas (`solicitudes_proveedor`, `registros_auditoria`, `configuracion_plataforma`) + `productos.motivo_moderacion` + `AuditAspect` | 3 tablas nuevas + 1 columna | ⬜ | [`SPEC.md`](.sprints/Sprint-B02_Entidades_Nuevas_y_Persistencia/SPEC.md) |
| **Sprint-B03** | Enriquecer moderación de productos (`proveedorRazonSocial`, `motivo`) + CRUD Categorías Admin | `GET/PATCH /admin/products/**`, `POST/PUT/PATCH /admin/categories/**` | ⬜ | [`SPEC.md`](.sprints/Sprint-B03_Moderacion_Productos_y_Categorias_CRUD/SPEC.md) |
| **Sprint-B04** | Endpoints de detalle para auditoría de órdenes y ficha de proveedor | `GET /admin/orders/{id}`, `GET /admin/providers/{id}` | ⬜ | [`SPEC.md`](.sprints/Sprint-B04_Detalle_Orden_y_Ficha_Proveedor/SPEC.md) |
| **Sprint-B05** | Aprobación/Rechazo de solicitudes de nuevos proveedores + seeder idempotente | `GET/PATCH /admin/provider-applications/**` | ⬜ | [`SPEC.md`](.sprints/Sprint-B05_Aprobacion_Nuevos_Proveedores/SPEC.md) |
| **Sprint-B06** | Analítica completa de 20 KPIs para los 3 Dashboards | `GET /admin/dashboard`, `/dashboard/commercial`, `/dashboard/logistics` | ⬜ | [`SPEC.md`](.sprints/Sprint-B06_Dashboards_Comercial_y_Logistica/SPEC.md) |
| **Sprint-B07** | Consulta/CSV de auditoría y gestión de configuración comercial | `GET /admin/audit-logs`, `/reports/audit.csv`, `GET/PUT /admin/settings` | ⬜ | [`SPEC.md`](.sprints/Sprint-B07_Auditoria_y_Configuracion_Plataforma/SPEC.md) |
| **Sprint-B_Audit** | **Gate 1:** Suite JUnit completa en verde + Swagger/OpenAPI verificado | 27/27 endpoints | ⬜ | [`SPEC.md`](.sprints/Sprint-B_Audit_Gate1/SPEC.md) |
