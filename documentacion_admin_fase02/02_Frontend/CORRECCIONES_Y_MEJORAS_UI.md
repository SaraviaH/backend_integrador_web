# Correcciones y Mejoras UI/UX Pendientes — Panel Administrador

> Inventario técnico de ajustes necesarios sobre `compunex-frontend/src/app/features/admin/` antes del cierre final en `edisonDev`.

---

## 1. Correcciones Críticas (Bloqueantes de Funcionalidad)

### C-01 · Botón Bloquear/Activar en `/admin/users` (`ADM-BUG-01`)
* **Archivo actual:** `features/admin/users/admin-users.component.ts`
* **Problema:** `toggleStatus()` envía `'SUSPENDIDO'`, pero `EstadoUsuario` en Back-end solo acepta `ACTIVO`, `INACTIVO` y `BLOQUEADO`.
* **Diseño de solución:**
  - Cambiar transición a `'BLOQUEADO'` (para deshabilitar acceso) y `'ACTIVO'` (para reactivar).
  - Mostrar badge diferenciado para `ACTIVO` (verde), `INACTIVO` (ámbar) y `BLOQUEADO` (rojo).
  - Incluir un modal compacto para capturar `motivo` cuando se bloquea una cuenta (ej. *"Incumplimiento de verificación RUC"*).

### C-02 · Conteo de Productos al Verificar Proveedor (`ADM-BUG-02`)
* **Archivo afectado:** `AdminPanelService.toggleVerificarProveedor()` (Back-end) y `AdminProvidersComponent` (Front-end).
* **Problema:** Al pulsar `Verificar` o `Destacar`, la respuesta vuelve con `totalProductos: 0` y sobrescribe el número real en pantalla.
* **Diseño de solución:** Calcular el conteo real de productos activos del proveedor en Back-end al responder el `PATCH`.

### C-03 · Diferenciación Visual y Funcional de Planes SaaS (`ADM-BUG-03`)
* **Archivo afectado:** `AdminPanelService.guardarSuscripcion()` y `AdminSubscriptionsComponent`.
* **Problema:** Tanto `PRO_FACTURACION` (S/ 149) como `ENTERPRISE_SUNAT` (S/ 349) activan `GRE ON`.
* **Diseño de solución:**
  - `BASICO_CATALOGO`: `SUNAT OFF` · `GRE OFF` (`S/ 0.00`)
  - `PRO_FACTURACION`: `SUNAT ON` · `GRE OFF` (`S/ 149.00`)
  - `ENTERPRISE_SUNAT`: `SUNAT ON` · `GRE ON` (`S/ 349.00`)

---

## 2. Mejoras UX/UI Recomendadas (Alto Valor en Demo)

1. **Barra de búsqueda y filtros en tablas administrativas (`ADM-GAP-02`):**
   - `/admin/providers`: búsqueda por Razón Social / RUC + filtro (`Todos`, `Verificados`, `Pendientes`).
   - `/admin/users`: búsqueda por nombre/correo + filtro por rol (`ALL`, `CLIENTE`, `PROVEEDOR`, `ADMIN`) y estado.
   - `/admin/orders`: búsqueda por código/RUC + filtro por estado (`ALL`, `PAGADO`, `PROCESANDO`, `CANCELADO`).
   - `/admin/subscriptions`: filtro por plan (`ALL`, `BASICO_CATALOGO`, `PRO_FACTURACION`, `ENTERPRISE_SUNAT`).
2. **Columna Proveedor y motivo de moderación en `/admin/products` (`ADM-GAP-01`):**
   - Mostrar la razón social del proveedor dueño del producto en cada fila y permitir escribir un motivo breve al pulsar `Ocultar`.
3. **Modal de Detalle de Orden en `/admin/orders` (`ADM-GAP-03`):**
   - Botón `Ver Detalle` por fila para abrir un modal/drawer con: datos del comprador, código de autorización, lista de subórdenes por proveedor, estado logístico e ítems comprados.
4. **Criterios de Accesibilidad y Calidad:**
   - Contraste WCAG AA en modo claro (`#F4F9FC` / `#04202E`) y oscuro (`#061722` / `#F2F9FC`).
   - Todos los botones de tabla con estado `disabled` mientras la petición HTTP está en curso para evitar doble clic.
   - Mensajes claros mediante `ToastStateService` ante éxito (`200`) y error (`400`/`403`/`404`/`500`).
