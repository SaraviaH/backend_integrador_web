# SPEC — Sprint-F05: Dashboard Logístico y Cumplimiento SLA (`P-ADM-01C`)

## 1. Objetivo del Sprint
Implementar la pantalla `/admin/dashboard/logistics` (`AdminLogisticsDashboardComponent`) presentando los **KPIs 11–15** (Lead Time de despacho, tasa de entrega, cumplimiento SLA `< 24h`, alertas de cuello de botella y ranking logístico por proveedor).

## 2. Alcance
* **Incluido:**
  - Ruta lazy `/admin/dashboard/logistics` en `app.routes.ts`.
  - 4 KPI Cards SLA (`Tiempo Prom. Despacho`, `Tasa Entrega Exitosa`, `Cumplimiento SLA <24h`, `Subórdenes Retrasadas >24h / >48h`).
  - Embudo visual de estados (`PENDIENTE_DESPACHO` → `EN_PREPARACION` → `DESPACHADO` → `ENTREGADO` / `CANCELADO`).
  - Tabla `.b2b-table` de **Alertas de Cuello de Botella** con enlace directo a `/admin/orders/:id`.
  - Tabla `.b2b-table` de **Ranking Logístico por Proveedor** (velocidad en horas y % entrega).

## 3. Escenarios Given-When-Then
* **E1:** Dado subórdenes retrasadas `>24h`, cuando carga `/admin/dashboard/logistics`, entonces se listan en la tabla de alertas con badge de severidad y botón `Auditar Orden`.
* **E2:** Dado `0` subórdenes retrasadas, entonces muestra estado positivo *"Sin cuellos de botella logísticos activos"*.

## 4. Definition of Done (DoD)
- [ ] `npm.cmd run build` limpio (`0` errores).
- [ ] 4 estados visuales implementados y probados.
