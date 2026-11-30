# Correcciones y Mejoras UI/UX — Panel Administrador (`12 Pantallas`)

> Documento de diseño de Fase 02 sobre el estado actual de `compunex-frontend/src/app/features/admin/` y las 5 pantallas nuevas diseñadas.

---

## 1. Correcciones Críticas sobre Pantallas Existentes

### C-01 · Enum de Estado de Usuario en `/admin/users` (`ADM-BUG-01`)
* **Situación actual:** `AdminUsersComponent.toggleStatus()` envía `"SUSPENDIDO"`, valor inexistente en `EstadoUsuario` (`ACTIVO`, `INACTIVO`, `BLOQUEADO`).
* **Corrección diseñada:**
  - Reemplazar acción por `Bloquear` (`"BLOQUEADO"`) / `Activar` (`"ACTIVO"`) y soporte visual para `"INACTIVO"`.
  - Abrir `AdminConfirmReasonModalComponent` al bloquear para exigir motivo auditable.

### C-02 · Conteo Real de Productos al Verificar Proveedor (`ADM-BUG-02`)
* **Situación actual:** `PATCH /api/v1/admin/providers/{id}/verify` responde `totalProductos: 0`, borrando el número real en la tabla hasta refrescar.
* **Corrección diseñada:** Calcular `totalProductos` activos reales en Back-end y actualizar solo la fila afectada en Front-end sin perder métricas.

### C-03 · Diferenciación Comercial `PRO_FACTURACION` vs `ENTERPRISE_SUNAT` (`ADM-BUG-03`)
* **Situación actual:** Ambos planes devuelven `incluyeGuiaRemision: true`.
* **Corrección diseñada:**
  - `BASICO_CATALOGO` (S/ 0): `SUNAT OFF` · `GRE OFF`
  - `PRO_FACTURACION` (S/ 149): `SUNAT ON` · `GRE OFF`
  - `ENTERPRISE_SUNAT` (S/ 349): `SUNAT ON` · `GRE ON`

### C-04 · Visibilidad de Proveedor y Motivo en `/admin/products` (`ADM-GAP-01`)
* **Situación actual:** La tabla no muestra qué proveedor publicó cada producto y `PATCH /status` no captura motivo de moderación.
* **Corrección diseñada:** Mostrar columna `Proveedor` (`proveedorRazonSocial`) y solicitar motivo opcional al pulsar `Ocultar` (`OCULTO_POR_ADMIN`).

---

## 2. Mejoras Transversales UX/UI para Todas las Tablas Admin (`ADM-GAP-02`)

1. **Componente Molécula `AdminFilterBarComponent`:**
   - Unificar búsqueda instantánea + selects de filtro (`Estado`, `Rol`, `Plan`, `Categoría`) con botón `Limpiar filtros` en `/admin/products`, `/admin/providers`, `/admin/users`, `/admin/orders`, `/admin/subscriptions` y `/admin/audit`.
2. **Estados de Interacción Completos (sin pantalla en blanco):**
   - *Loading:* Skeleton rows/cards respetando modo claro (`#E1F2FA`) y oscuro (`#1D4960`).
   - *Saving por fila:* Deshabilitar solo los botones de la fila en proceso (`busyId()`).
   - *Empty state:* Mensaje contextual (diferenciando *"Sin registros"* vs *"Sin resultados para tu búsqueda"*).
   - *Error state:* Banner con botón `Reintentar` + notificación en `ToastStateService`.
3. **Navegación Sidebar Agrupada (`AdminSidebarComponent`):**
   Organizar los enlaces en 3 bloques limpios manteniendo el fondo `/images/sidebar-bg.jpg` + degradado:
   - **Analítica:** `Dashboard y Gráficas`, `Centro de Reportes`.
   - **Operación B2B:** `Suscripciones SaaS`, `Moderar Productos`, `Categorías`, `Proveedores`, `Usuarios`, `Órdenes Globales`.
   - **Gobierno y Sistema:** `Bitácora de Auditoría`, `Configuración`.

---

## 3. Lineamientos de Diseño para las 5 Pantallas Nuevas

| Pantalla | Layout y Componentes Clave | Reglas Visuales |
| :--- | :--- | :--- |
| **`P-ADM-08` Detalle de Orden** | Breadcrumb `Órdenes Globales / PED-...` · Cabecera con badge estado · Grid 2 cols (Comprador + Pago) · Tarjetas por suborden con tabla `.b2b-table` de ítems. | Solo lectura; montos alineados a la derecha en `font-mono`. |
| **`P-ADM-09` Ficha Proveedor** | Cabecera corporativa + acciones `Verificar`/`Destacar` · 3 KPIs del proveedor · Card Plan SaaS · Tabla `.b2b-table` de productos del proveedor. | Enlace directo a `/admin/subscriptions` y `/admin/products`. |
| **`P-ADM-10` Categorías** | Header con CTA `+ Nueva Categoría` · Tabla `.b2b-table` con subcategorías en chips · Modal crear/editar categoría. | Bloquear desactivación sin confirmación si tiene productos activos. |
| **`P-ADM-11` Auditoría** | Barra de filtros (acción, usuario, resultado, fechas) + botón `Exportar CSV` · Tabla `.b2b-table` paginada con badges `OK` (verde) / `ERROR` (rojo). | Inmutable; sin botones de edición o borrado. |
| **`P-ADM-12` Configuración** | 3 tarjetas de formulario reactivo con validaciones numéricas (`IGV 0-30%`, `Comisión 0-20%`, tarifas `>= 0`) y botón `Guardar Cambios`. | Confirmación por toast al guardar; advertencia de que aplica solo a operaciones nuevas. |
| **`P-ADM-13` Aprobación de Proveedores** | Tabs `Pendientes / Aprobadas / Rechazadas` con badge contador · Tarjetas/tabla con RUC, razón social, dirección, experiencia · Botones `Aprobar` y `Rechazar` (con `AdminConfirmReasonModalComponent`). | Bloquear doble envío por fila; badge en sidebar mostrando cantidad de solicitudes pendientes. |
