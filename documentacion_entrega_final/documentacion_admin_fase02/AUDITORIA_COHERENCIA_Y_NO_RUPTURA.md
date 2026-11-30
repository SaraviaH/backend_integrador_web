# Quality Gate — Auditoría de Coherencia, Flujos y Cero Rupturas (Fase 02 → Fase 03)

> **Metodología:** `Metodologia_SDLC_GitFlow_IA` — Quality Gate de Fase 02  
> **Rama auditada:** `edisonDev` (`87/87` tests JUnit pasando, `ng build` en verde antes de Fase 03)  
> **Objetivo:** Verificar que los **3 Dashboards**, las **15 Pantallas**, los **20 KPIs**, las **3 Tablas nuevas** y los **27 Endpoints** del Administrador encajen con el sistema existente **sin romper ningún flujo de Cliente, Proveedor, Seguridad JWT ni las 87 pruebas JUnit vigentes**.

---

## 1. Matriz de Trazabilidad Completa (Pantallas ↔ Endpoints ↔ Tablas ↔ KPIs)

| Pantalla | Ruta | Endpoints REST | Tablas MySQL | KPIs / Bugs Cubiertos |
| :--- | :--- | :--- | :--- | :--- |
| `P-ADM-01A` Dashboard Ejecutivo | `/admin/dashboard` | `GET /admin/dashboard`, `GET /admin/reports/executive.csv` | `ordenes`, `subordenes_factura`, `suscripciones_proveedor`, `usuarios`, `productos` | KPIs `1–6` |
| `P-ADM-01B` Dashboard Comercial | `/admin/dashboard/commercial` | `GET /admin/dashboard/commercial` | `ordenes`, `subordenes_factura`, `orden_items`, `productos`, `categorias`, `perfiles_proveedor`, `solicitudes_proveedor` | KPIs `7–10`, `16–20` |
| `P-ADM-01C` Dashboard Logístico | `/admin/dashboard/logistics` | `GET /admin/dashboard/logistics` | `subordenes_factura`, `ordenes`, `perfiles_proveedor` | KPIs `11–15` |
| `P-ADM-02` Centro de Reportes | `/admin/reports` | `GET /admin/reports/{executive\|orders\|subscriptions\|audit}.csv` | Lectura consolidada | Exportación Excel/PDF |
| `P-ADM-03` Suscripciones *(Simulado)* | `/admin/subscriptions` | `GET/POST /admin/subscriptions` | `suscripciones_proveedor`, `perfiles_proveedor` | `ADM-BUG-03` (GRE solo en Enterprise) |
| `P-ADM-04` Moderar Productos | `/admin/products` | `GET /admin/products`, `PATCH /admin/products/{id}/status` | `productos` *(+ `motivo_moderacion`)*, `perfiles_proveedor` | `ADM-GAP-01` |
| `P-ADM-05` Proveedores | `/admin/providers` | `GET /admin/providers`, `PATCH /admin/providers/{id}/verify` | `perfiles_proveedor`, `productos` | `ADM-BUG-02` (`totalProductos` real) |
| `P-ADM-06` Usuarios | `/admin/users` | `GET /admin/users`, `PATCH /admin/users/{id}/status` | `usuarios` | `ADM-BUG-01` (`BLOQUEADO` válido) |
| `P-ADM-07` Órdenes Globales | `/admin/orders` | `GET /admin/orders` | `ordenes`, `subordenes_factura` | `ADM-GAP-02` |
| `P-ADM-08` Detalle de Orden | `/admin/orders/:id` | `GET /admin/orders/{ordenId}` | `ordenes`, `subordenes_factura`, `orden_items` | `ADM-NEW-01` |
| `P-ADM-09` Ficha de Proveedor | `/admin/providers/:id` | `GET /admin/providers/{id}` | `perfiles_proveedor`, `suscripciones_proveedor`, `subordenes_factura`, `productos` | `ADM-NEW-02` |
| `P-ADM-10` Categorías | `/admin/categories` | `POST/PUT/PATCH /admin/categories/**` | `categorias`, `subcategorias`, `productos` | `ADM-NEW-03` |
| `P-ADM-11` Bitácora Auditoría | `/admin/audit` | `GET /admin/audit-logs`, `GET /admin/reports/audit.csv` | `registros_auditoria` *(nueva)* | `ADM-NEW-04` |
| `P-ADM-12` Configuración | `/admin/settings` | `GET/PUT /admin/settings` | `configuracion_plataforma` *(nueva)* | `ADM-NEW-05` |
| `P-ADM-13` Aprobación Proveedores | `/admin/provider-applications` | `GET /admin/provider-applications`, `PATCH .../{approve\|reject}` | `solicitudes_proveedor` *(nueva)*, `perfiles_proveedor`, `usuarios` | `ADM-NEW-06` + KPI `20` |

**Resultado de trazabilidad:** `100%` (cero pantallas sin API, cero endpoints huérfanos, cero KPIs sin fuente verificada).

---

## 2. Auditoría de Flujos y Reglas de Cero Ruptura (Zero Breaking Changes)

### Flujo 1 · Seguridad Spring Security y JWT (`SecurityConfig.java`)
* **Verificación:** La línea 78 de `SecurityConfig.java` ya declara `.requestMatchers("/api/v1/admin/**").hasRole("ADMIN")`.
* **Impacto:** **Cero cambios necesarios en `SecurityConfig`**. Los 14 endpoints nuevos bajo `/api/v1/admin/**` heredan automáticamente protección estricta `401`/`403` sin afectar rutas públicas, de cliente ni de proveedor.

### Flujo 2 · Registro / Activación de Proveedor vs `P-ADM-13` (`solicitudes_proveedor`)
* **Riesgo detectado:** `CompanyRegistrationTest`, `SecurityAuthorizationTest` y `ProviderProfileControllerTest` esperan que `POST /api/v1/auth/register-company` y `POST /api/v1/providers/me/activate` sigan otorgando acceso inmediato.
* **Regla de implementación segura:** **No alterar el comportamiento existente** de `register-company` ni `activate`. `P-ADM-13` opera sobre la tabla independiente `solicitudes_proveedor` (con datos semilla realistas y endpoint de postulación opcional), aprobando/creando `PerfilProveedor` verificado sin romper ningún flujo ni test previo.

### Flujo 3 · Moderación de Productos (`CambiarEstadoProductoDTO` y `ProductoResumenResponseDTO`)
* **Riesgo detectado:** `AdminProductoControllerTest` y `AdminProductoServiceTest` instancian `new CambiarEstadoProductoDTO(EstadoProducto.OCULTO_POR_ADMIN)` con 1 argumento.
* **Regla de implementación segura:** Al añadir `String motivo` opcional al `record CambiarEstadoProductoDTO(EstadoProducto estado, String motivo)`, **incluir obligatoriamente el constructor sobrecargado de 1 argumento** `public CambiarEstadoProductoDTO(EstadoProducto estado) { this(estado, null); }`. En `ProductoResumenResponseDTO`, añadir `proveedorRazonSocial` como campo aditivo al final (cero impacto en consumidores actuales).

### Flujo 4 · Auditoría Transversal (`AuditAspect` vs `AuditAspectTest`)
* **Riesgo detectado:** `AuditAspectTest` (línea 23) instancia `new AuditAspect()` directamente sin argumentos (`new AuditAspect()`).
* **Regla de implementación segura:** Conservar el constructor sin argumentos `public AuditAspect() {}` e inyectar `RegistroAuditoriaAdminRepository` mediante `@Autowired(required = false)` con guarda `if (auditRepository != null)` dentro de `try/catch` para que una falla de escritura de log jamás aborte una operación de negocio.

### Flujo 5 · Checkout *Split Order*, Pasarela y Despacho de Proveedor
* **Verificación:** `P-ADM-01A/B/C`, `P-ADM-07` y `P-ADM-08` realizan únicamente consultas de **solo lectura** sobre `ordenes`, `subordenes_factura` y `orden_items`.
* **Impacto:** **Cero modificaciones** a `OrderServiceImpl` ni `ProviderSalesController`.

### Flujo 6 · Suscripciones SaaS (`P-ADM-03`) — Aislamiento Simulado
* **Verificación:** Opera exclusivamente sobre `suscripciones_proveedor` sin llamadas HTTP externas ni dependencias de SUNAT real.
* **Impacto:** Cero riesgo de timeouts o fallos externos en demostración.

### Flujo 7 · Despliegue Cloud (`Render` + `Netlify` + `Enzonic MySQL`)
* **Verificación sobre `origin/main` (`4149664`, `319b384`, `79a2afe`):**
  - `compunex-backend/Dockerfile` ejecuta `java -jar app.jar` sin parámetro `--spring.profiles.active`.
  - `application.properties` usa `server.port=${PORT:8080}` y Enzonic MySQL (`main`, `sslMode=REQUIRED`).
  - `netlify.toml` compila `compunex-frontend` en Node 20 (`npm run build` → `dist/compunex-frontend/browser`) usando `environment.prod.ts` (`https://compunex-backend.onrender.com/api/v1`).
* **Reglas obligatorias de no interferencia:**
  1. **NO** añadir `spring.profiles.active=dev` como default en `application.properties` (usar `application-local.yml` opt-in solo en local).
  2. **NO** modificar `Dockerfile`, `netlify.toml` ni `environment.prod.ts`.
  3. Toda llamada HTTP nueva en Angular debe usar `environment.apiUrl` (nunca `localhost` hardcodeado).

---

## 3. Alerta Técnica Pre-Implementación (Archivos Vacíos Detectados)

Durante la auditoría se detectaron **4 archivos `.java` vacíos (`0 bytes`)** sin seguimiento en `compunex-backend/src/main/java/com/compunex/b2b/modules/admin/`:
* `entity/ConfiguracionPlataforma.java` (`0 bytes`)
* `entity/RegistroAuditoriaAdmin.java` (`0 bytes`)
* `repository/ConfiguracionPlataformaRepository.java` (`0 bytes`)
* `repository/RegistroAuditoriaAdminRepository.java` (`0 bytes`)

**Acción obligatoria al iniciar Fase 03:** Completar estos 4 archivos inmediatamente como primer paso del Sprint Back-end para evitar que queden clases vacías en `src/main/java`.

---

## 4. Orden Seguro de Implementación en Fase 03 (`edisonDev`)

1. **Bloque 1 — Correcciones Críticas (`ADM-BUG-01..03`):** `AdminUsersComponent` (`BLOQUEADO` + modal motivo), `AdminPanelService.toggleVerificarProveedor` (`totalProductos` real) y `guardarSuscripcion` (`PRO_FACTURACION` con `GRE: false`).
2. **Bloque 2 — Entidades y Tablas Nuevas + Retrocompatibilidad:** Implementar `SolicitudProveedor`, `RegistroAuditoriaAdmin`, `ConfiguracionPlataforma`, `productos.motivo_moderacion`, constructor compatible en `CambiarEstadoProductoDTO` y `AuditAspect` no bloqueante.
3. **Bloque 3 — Endpoints Analíticos y Nuevos Controladores Admin:** `dashboard/commercial`, `dashboard/logistics`, `orders/{id}`, `providers/{id}`, `categories` CRUD, `audit-logs`, `settings`, `provider-applications` + pruebas JUnit dedicadas.
4. **Bloque 4 — Pantallas Angular (`P-ADM-01B/C` y `P-ADM-08..13`) + Moléculas compartidas:** `AdminFilterBarComponent`, `AdminConfirmReasonModalComponent`, rutas lazy en `app.routes.ts` y enlaces agrupados en `AdminSidebarComponent`.
5. **Bloque 5 — Verificación Integral (Gate Final):** `.\mvnw.cmd test` (`100%` verde) + `npm.cmd run build` (`0` errores) + pruebas visuales/funcionales en navegador.

---

## 5. Dictamen del Quality Gate de Fase 02

**ESTADO: ✅ APROBADO PARA FASE 03 (CONSTRUCCIÓN EN `edisonDev`)**  
La documentación está completa, trazada al 100% contra la base de datos MySQL real y blindada contra regresiones en los módulos existentes.
