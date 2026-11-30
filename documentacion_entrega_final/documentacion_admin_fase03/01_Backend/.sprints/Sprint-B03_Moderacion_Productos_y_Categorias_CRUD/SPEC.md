# SPEC — Sprint-B03: Moderación de Productos Mejorada y CRUD Categorías Admin

## 1. Objetivo del Sprint
Exponer `proveedorRazonSocial` y `motivo` opcional en moderación de productos (`ADM-GAP-01`) e implementar los 3 endpoints administrativos de categorías (`P-ADM-10`).

## 2. Alcance
* **Incluido:**
  - `CambiarEstadoProductoDTO(EstadoProducto estado, String motivo)` **con constructor sobrecargado de 1 parámetro** `public CambiarEstadoProductoDTO(EstadoProducto estado) { this(estado, null); }`.
  - Persistir `producto.setMotivoModeracion(request.motivo())` en `AdminProductoServiceImpl`.
  - Añadir `proveedorRazonSocial` y `motivoModeracion` al final de `ProductoResumenResponseDTO` (aditivo, sin romper consumidores).
  - Crear `AdminCategoriaController` (o agregar en `AdminPanelController`) bajo `/api/v1/admin/categories`: `POST`, `PUT /{id}`, `PATCH /{id}/status`.
* **Fuera de alcance:** Modificar `GET /api/v1/categories` público.

## 3. Escenarios Given-When-Then
* **E1:** Dado `PATCH /api/v1/admin/products/1/status` con `{"estado":"OCULTO_POR_ADMIN","motivo":"Precio fuera de mercado"}`, entonces guarda `motivo_moderacion` y responde `200 OK`.
* **E2:** Dado `POST /api/v1/admin/categories` con payload válido, entonces crea categoría y subcategorías respondiendo `201 Created`; si el `id` ya existe, responde `409 Conflict`.
* **E3:** Dado `PATCH /api/v1/admin/categories/{id}/status` con `INACTIVA` sobre una categoría con productos activos, entonces valida regla de integridad (conflicto `409` o confirmación explícita).

## 4. Definition of Done (DoD)
- [ ] `AdminProductoControllerTest` y `AdminProductoServiceTest` previos siguen pasando sin cambios obligatorios.
- [ ] Nuevos tests JUnit para categorías admin y motivo de moderación en verde.
