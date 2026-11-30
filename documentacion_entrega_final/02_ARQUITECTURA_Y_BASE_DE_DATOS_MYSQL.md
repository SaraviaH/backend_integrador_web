# 02. Arquitectura del Sistema y Base de Datos MySQL 8.0

---

## 1. Arquitectura Cliente–Servidor

COMPUNEX B2B implementa una arquitectura **desacoplada Cliente–Servidor** sobre HTTP/REST asegurada con tokens **JWT (JSON Web Tokens)** firmados con HMAC-SHA (`JJWT 0.12.6`):

* **Cliente SPA (`compunex-frontend`):** Angular `18.2` con *Standalone Components*, Signals, Tailwind CSS `3.4`, interceptores HTTP (`authInterceptor` y `errorInterceptor`) y guards funcionales (`authGuard` y `roleGuard`).
* **Servidor API REST (`compunex-backend`):** Spring Boot `3.5.16` sobre Java `21`, organizado bajo arquitectura monolítica modular por capas (`controller`, `service`, `repository`, `entity`, `dto`, `config`, `security`, `exception`).
* **Motor de Persistencia:** **MySQL 8.0** (`compunex_b2b`) conectado mediante usuario dedicado distinto de `root` (`compunex_app`), con generación de esquema gestionada por Hibernate (`spring.jpa.hibernate.ddl-auto=update`).

### Módulos Back-end (`com.compunex.b2b.modules`)

| Módulo | Responsabilidad Principal |
| :--- | :--- |
| **`auth`** | Autenticación JWT, registro corporativo de empresa/proveedor, consulta de sesión (`/me`) y cambio de contraseña. |
| **`perfiles`** | Gestión de perfil comercial del proveedor (`PerfilProveedor`), RUC, verificación y activación de cuenta proveedora. |
| **`catalogo`** | Categorías, subcategorías, publicaciones B2B de proveedores, catálogo público filtrable y moderación administrativa. |
| **`media`** | Carga multipart de imágenes (`5 MB` máx.) y exposición pública segura de archivos locales (`uploads`). |
| **`ordenes`** | Carrito/Checkout con pasarela simulada B2B, patrón **Split Order** (`1` Orden Padre -> `N` Subórdenes/Facturas por proveedor), seguimiento logístico y emisión simulada SUNAT/GRE. |
| **`admin`** | Dashboard ejecutivo, gráficas mensuales/categorías, gestión de suscripciones SaaS, verificación de proveedores, bloqueo de usuarios y exportación de reportes CSV. |

---

## 2. Seguridad y Matriz RBAC

* **Stateless JWT:** Todo endpoint privado exige cabecera `Authorization: Bearer <token>`.
* **Roles configurados en `SecurityConfig` y anotaciones `@PreAuthorize`:**
  * **Público:** `POST /api/v1/auth/login`, `POST /api/v1/auth/register*`, `GET /api/v1/categories/**`, `GET /api/v1/products/**`, `GET /api/v1/media/files/**`, `/swagger-ui.html`, `/api-docs/**`.
  * **`ROLE_CLIENTE` / autenticado:** `POST /api/v1/orders/checkout`, `GET /api/v1/orders/me/**`, `POST /api/v1/providers/me/activate`, `GET /api/v1/auth/me`.
  * **`ROLE_PROVEEDOR`:** `/api/v1/providers/me/profile`, `/api/v1/providers/me/products/**`, `/api/v1/providers/me/sales/**`.
  * **`ROLE_ADMIN`:** `/api/v1/admin/**` y `/api/v1/admin/products/**`.

---

## 3. Flujo Split Order, Pasarela B2B y Facturación SUNAT

```mermaid
sequenceDiagram
    actor C as Comprador B2B
    participant FE as Angular Checkout
    participant BE as OrderServiceImpl
    participant DB as MySQL 8.0 (compunex_b2b)

    C->>FE: Confirma carrito multi-proveedor + método de pago
    FE->>BE: POST /api/v1/orders/checkout
    BE->>BE: Agrupa ítems por proveedor y calcula IGV 18%
    BE->>DB: Persiste 1 Orden Padre + N SubordenFactura + OrdenItems
    BE-->>FE: Retorna OrdenDetalle + código autorización + subórdenes
    C->>FE: Descarga comprobante general o factura individual por proveedor
```

---

## 4. Modelo Entidad–Relación en MySQL (`compunex_b2b`)

```mermaid
erDiagram
    USUARIOS ||--o| PERFILES_PROVEEDOR : "tiene"
    USUARIOS ||--o{ ORDENES : "compra"
    USUARIOS ||--o{ SUBORDENES_FACTURA : "vende"
    PERFILES_PROVEEDOR ||--o{ PRODUCTOS : "publica"
    PERFILES_PROVEEDOR ||--o{ SUSCRIPCIONES_PROVEEDOR : "contrata"
    CATEGORIAS ||--o{ SUBCATEGORIAS : "contiene"
    CATEGORIAS ||--o{ PRODUCTOS : "clasifica"
    PRODUCTOS ||--o{ IMAGENES_PRODUCTO : "incluye"
    PRODUCTOS ||--o{ PRODUCTO_ESPECIFICACIONES : "detalla"
    ORDENES ||--o{ SUBORDENES_FACTURA : "se divide en"
    SUBORDENES_FACTURA ||--o{ ORDEN_ITEMS : "contiene"
    PRODUCTOS ||--o{ ORDEN_ITEMS : "referencia"
```

### Tablas Clave Administradas

* `usuarios`: credenciales BCrypt, `rol` (`ADMIN`, `PROVEEDOR`, `CLIENTE`), `estado` (`ACTIVO`, `SUSPENDIDO`, etc.).
* `perfiles_proveedor`: `identificacion_fiscal` (RUC), `razon_social`, `verificado`, `destacado`.
* `suscripciones_proveedor`: `plan` (`BASICO_CATALOGO`, `PRO_FACTURACION`, `ENTERPRISE_SUNAT`), `precio_mensual`, `incluye_facturacion_sunat`, `incluye_guia_remision`, `estado`, fechas de vigencia.
* `ordenes` / `subordenes_factura` / `orden_items`: trazabilidad monetaria (`monto_subtotal`, `monto_igv`, `monto_total`), método de pago y estados logísticos (`PENDIENTE_DESPACHO` -> `EN_PREPARACION` -> `DESPACHADO` -> `ENTREGADO` / `CANCELADO`).
* `registros_auditoria`: bitácora transversal AOP (`AuditAspect`) para eventos críticos como moderación administrativa.
