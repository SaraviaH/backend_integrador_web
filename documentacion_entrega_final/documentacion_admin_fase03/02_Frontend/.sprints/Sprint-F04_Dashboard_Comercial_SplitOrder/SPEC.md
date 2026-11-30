# SPEC — Sprint-F04: Dashboard Comercial, *Split Order* y Oferta (`P-ADM-01B`)

## 1. Objetivo del Sprint
Implementar la pantalla `/admin/dashboard/commercial` (`AdminCommercialDashboardComponent`) mostrando los **KPIs 7–10 y 16–20** para demostrar la eficacia del modelo *Split Order* y la salud comercial del marketplace.

## 2. Alcance
* **Incluido:**
  - Ruta lazy `/admin/dashboard/commercial` en `app.routes.ts`.
  - 4 tarjetas principales: **Índice Multi-Proveedor** (`subórdenes/orden` + `% compras ≥ 2 proveedores`), **Tasa de Éxito de Pago vs Cancelación**, **Concentración Top 1 / Top 3** (con alerta visual ámbar/roja si `alertaConcentracionAlta == true`) y **Rotación de Catálogo / Aprobación de Proveedores**.
  - Gráfica de barras horizontales de **Métodos de Pago B2B** (`TRANSFERENCIA_B2B`, `CREDITO_B2B`, `TARJETA_CORPORATIVA`) y reutilización de `AdminCategoryChartComponent`.
  - Indicadores de **Activación de Proveedores (%)** y **Calidad/Moderación (%)**.

## 3. Escenarios Given-When-Then
* **E1:** Dado `GET /api/v1/admin/dashboard/commercial` respondiendo `200 OK`, cuando se abre `/admin/dashboard/commercial`, entonces se renderizan los indicadores *Split Order*, alerta de concentración y gráficas sin errores.
* **E2:** Dado un fallo de red, entonces muestra banner de error con botón `Reintentar`.

## 4. Definition of Done (DoD)
- [ ] `npm.cmd run build` limpio (`0` errores).
- [ ] Soporte completo de modo claro/oscuro y responsive.
