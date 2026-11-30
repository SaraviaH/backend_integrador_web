# SPEC — Sprint-F06: Detalle de Orden (`P-ADM-08`) y Ficha de Proveedor (`P-ADM-09`)

## 1. Objetivo del Sprint
Implementar las dos vistas de inspección profunda en solo lectura comercial: `/admin/orders/:id` (`AdminOrderDetailComponent`) y `/admin/providers/:id` (`AdminProviderDetailComponent`).

## 2. Alcance
* **Incluido:**
  - `P-ADM-08` (`/admin/orders/:id`): breadcrumb `Órdenes Globales / PED-...`, tarjeta de comprador (RUC/dirección), tarjeta de pago/autorización y desglose de cada **suborden por proveedor** con tabla `.b2b-table` de ítems, subtotal, IGV y total.
  - `P-ADM-09` (`/admin/providers/:id`): cabecera corporativa con acciones `Verificar`/`Destacar`, 3 mini-KPIs (GMV, entregadas, SLA), tarjeta de plan SaaS vigente (simulado) y tabla de productos publicados del proveedor.
  - Registro de rutas lazy `orders/:id` y `providers/:id` en `app.routes.ts`.
* **Fuera de alcance:** Modificar estados de despacho o editar datos fiscales.

## 3. Escenarios Given-When-Then
* **E1:** Dado `/admin/orders/7`, cuando carga el detalle, entonces muestra todas las subórdenes divididas por proveedor y sus ítems.
* **E2:** Dado `/admin/providers/1`, cuando se pulsa `Destacar`, entonces actualiza el estado sin recargar toda la página ni perder las métricas.

## 4. Definition of Done (DoD)
- [ ] `npm.cmd run build` limpio (`0` errores).
- [ ] Manejo correcto de `404` cuando el ID no existe (estado de error con enlace de retorno).
