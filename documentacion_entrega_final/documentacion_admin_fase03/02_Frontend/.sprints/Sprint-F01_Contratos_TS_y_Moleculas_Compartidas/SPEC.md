# SPEC — Sprint-F01: Contratos TypeScript, Moléculas Compartidas y Sidebar Agrupado

## 1. Objetivo del Sprint
Preparar el andamiaje compartido del Front-end Admin: todos los métodos e interfaces en `AdminApiService`, dos moléculas reutilizables (`AdminFilterBarComponent`, `AdminConfirmReasonModalComponent`) y el `AdminSidebarComponent` agrupado en 3 secciones.

## 2. Alcance
* **Incluido:**
  - Extender `AdminApiService` con interfaces tipadas y métodos para los 14 endpoints nuevos (`getCommercialDashboard`, `getLogisticsDashboard`, `getOrderDetail`, `getProviderDetail`, `createCategory`, `updateCategory`, `updateCategoryStatus`, `getProviderApplications`, `approveProviderApplication`, `rejectProviderApplication`, `getAuditLogs`, `downloadReport('audit')`, `getSettings`, `updateSettings`).
  - Crear `features/admin/shared/admin-filter-bar.component.ts` (buscador + selects configurables + botón limpiar).
  - Crear `features/admin/shared/admin-confirm-reason-modal.component.ts` (diálogo accesible con motivo opcional/obligatorio).
  - Organizar `AdminSidebarComponent` en 3 grupos (**Analítica**, **Operación B2B**, **Gobierno y Sistema**).
* **Fuera de alcance:** Implementación de páginas individuales (`F02..F09`).

## 3. Escenarios Given-When-Then
* **E1:** Dado `AdminConfirmReasonModalComponent` con `requireReason = true`, cuando el usuario intenta confirmar con texto vacío, entonces el botón permanece deshabilitado y muestra aviso de validación.
* **E2:** Dado `AdminSidebarComponent`, cuando se renderiza en desktop (`1366px`) y móvil (`375px`), entonces muestra los 3 grupos sobre el fondo `/images/sidebar-bg.jpg` sin desbordamiento.

## 4. Definition of Done (DoD)
- [ ] Cero `any` en `AdminApiService`.
- [ ] `npm.cmd run build` limpio (`0` errores).
