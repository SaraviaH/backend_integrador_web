# SPEC — Sprint-F07: Gestión de Categorías y Subcategorías (`P-ADM-10`)

## 1. Objetivo del Sprint
Implementar la pantalla `/admin/categories` (`AdminCategoriesComponent`) para administrar la taxonomía oficial de hardware B2B.

## 2. Alcance
* **Incluido:**
  - Ruta lazy `/admin/categories` en `app.routes.ts`.
  - Tabla `.b2b-table` de categorías con slug `id`, nombre, icono, chips de subcategorías, total de productos y badge `ACTIVA`/`INACTIVA`.
  - Modal reactivo para crear nueva categoría (`POST /api/v1/admin/categories`) o editar existente (`PUT /api/v1/admin/categories/{id}`) gestionando lista dinámica de subcategorías.
  - Botón `Activar / Desactivar` (`PATCH /api/v1/admin/categories/{id}/status`) mostrando toast claro si el Back-end responde `409 Conflict`.

## 3. Escenarios Given-When-Then
* **E1:** Dado el modal de nueva categoría con datos válidos, cuando el admin guarda, entonces aparece en la tabla y dispara toast de éxito.
* **E2:** Dado un slug duplicado (`409 Conflict`), entonces muestra mensaje de error claro sin cerrar el modal.

## 4. Definition of Done (DoD)
- [ ] `npm.cmd run build` limpio (`0` errores).
- [ ] Formularios reactivos con validaciones visibles y accesibles.
