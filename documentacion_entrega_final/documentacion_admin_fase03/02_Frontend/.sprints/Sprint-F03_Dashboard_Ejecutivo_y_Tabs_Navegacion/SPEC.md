# SPEC — Sprint-F03: Mejora Dashboard Ejecutivo y Navegación entre 3 Dashboards (`P-ADM-01A`)

## 1. Objetivo del Sprint
Ampliar `/admin/dashboard` (`P-ADM-01A`) con el indicador de **Tasa de Recompra / Retención B2B (%)** y una barra de pestañas compartida (`AdminDashboardTabsComponent`) para alternar sin fricción entre **Ejecutivo**, **Comercial & Split Order** y **Logística & SLA**.

## 2. Alcance
* **Incluido:**
  - Crear `features/admin/dashboard/components/admin-dashboard-tabs.component.ts` con `routerLink` a `/admin/dashboard`, `/admin/dashboard/commercial` y `/admin/dashboard/logistics`.
  - Integrar tarjeta/indicador de `tasaRecompraPorcentaje` (`compradoresRecurrentes / compradoresUnicos`) en `AdminDashboardComponent`.
* **Fuera de alcance:** Implementación de `P-ADM-01B` y `P-ADM-01C` (cubiertos en `F04` y `F05`).

## 3. Escenarios Given-When-Then
* **E1:** Dado `/admin/dashboard`, cuando carga el dashboard, entonces se muestran las 3 pestañas de analítica con `Ejecutivo y Viabilidad` activa y el porcentaje de recompra visible.

## 4. Definition of Done (DoD)
- [ ] `npm.cmd run build` limpio (`0` errores).
- [ ] Sin desbordamientos ni solapamientos en `1366x840` y `375px`.
