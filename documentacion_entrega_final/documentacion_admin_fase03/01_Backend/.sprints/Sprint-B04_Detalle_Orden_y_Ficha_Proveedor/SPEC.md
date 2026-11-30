# SPEC — Sprint-B04: Endpoints de Detalle de Orden y Ficha de Proveedor

## 1. Objetivo del Sprint
Implementar los endpoints de consulta detallada `GET /api/v1/admin/orders/{ordenId}` (`P-ADM-08`) y `GET /api/v1/admin/providers/{id}` (`P-ADM-09`) en estricta solo lectura.

## 2. Alcance
* **Incluido:**
  - `GET /api/v1/admin/orders/{ordenId}` retornando comprador, RUC, dirección fiscal, pago, autorización y lista completa de `subordenes` con comprobante e `items`.
  - `GET /api/v1/admin/providers/{id}` retornando datos corporativos, `suscripcionActual`, `metricas` propias (GMV, subórdenes entregadas, SLA horas, productos activos) y `productosRecientes`.
* **Fuera de alcance:** Modificación de órdenes o edición de perfil del proveedor.

## 3. Escenarios Given-When-Then
* **E1:** Dado un `ordenId` existente, cuando se llama `GET /api/v1/admin/orders/{ordenId}`, entonces retorna `200 OK` con todas sus subórdenes e ítems.
* **E2:** Dado un `proveedorId` existente, cuando se llama `GET /api/v1/admin/providers/{id}`, entonces retorna `200 OK` con suscripción, métricas y productos.
* **E3:** Dado un ID inexistente en cualquiera de ambos endpoints, entonces retorna `404 Not Found`.

## 4. Definition of Done (DoD)
- [ ] Tests MockMvc + servicio para `200 OK` y `404 Not Found` en verde.
- [ ] `.\mvnw.cmd test` 100% en verde.
