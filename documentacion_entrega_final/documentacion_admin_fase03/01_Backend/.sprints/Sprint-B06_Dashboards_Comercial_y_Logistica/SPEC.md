# SPEC — Sprint-B06: Analítica Completa de 20 KPIs (Dashboards Comercial y Logístico)

## 1. Objetivo del Sprint
Ampliar `GET /api/v1/admin/dashboard` con métricas de recompra y construir los 2 nuevos endpoints analíticos `GET /api/v1/admin/dashboard/commercial` (`P-ADM-01B`) y `GET /api/v1/admin/dashboard/logistics` (`P-ADM-01C`).

## 2. Alcance
* **Incluido:**
  - En `GET /api/v1/admin/dashboard`: agregar `compradoresUnicos`, `compradoresRecurrentes` y `tasaRecompraPorcentaje` (KPI-5).
  - `GET /api/v1/admin/dashboard/commercial`: índice multi-proveedor, `% órdenes >= 2 proveedores`, conversión vs cancelación, métodos de pago con montos, comprobantes emitidos, concentración `Top 1 / Top 3 %` con `alertaConcentracionAlta`, activación de proveedores, rotación de catálogo, tasa de moderación y tasa/tiempo de aprobación de solicitudes (KPIs `7–10` y `16–20`).
  - `GET /api/v1/admin/dashboard/logistics`: tiempo promedio de despacho, tasa de entrega exitosa, cumplimiento SLA `< 24h`, alertas de cuello de botella (`>24h` / `>48h`), evolución mensual de despacho y ranking logístico por proveedor (KPIs `11–15`).
* **Fuera de alcance:** Modificar datos de `ordenes` o `subordenes_factura`.

## 3. Escenarios Given-When-Then
* **E1:** Dado el historial de órdenes en BD, cuando se invoca `GET /api/v1/admin/dashboard/commercial`, entonces responde `200 OK` con los 9 indicadores comerciales calculados sin divisiones por cero (incluso en BD vacía).
* **E2:** Dado subórdenes en distintos estados, cuando se invoca `GET /api/v1/admin/dashboard/logistics`, entonces responde `200 OK` con `cumplimientoSla24hPorcentaje`, `rankingLogisticoProveedores` y `alertasCuelloBotella`.

## 4. Definition of Done (DoD)
- [ ] Pruebas unitarias con datos reales y con BD vacía (`0` divisiones por cero).
- [ ] Tests MockMvc de ambos endpoints en `AdminPanelControllerTest` en verde.
