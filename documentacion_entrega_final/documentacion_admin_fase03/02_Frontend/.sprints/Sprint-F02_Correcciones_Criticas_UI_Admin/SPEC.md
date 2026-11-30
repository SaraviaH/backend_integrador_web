# SPEC — Sprint-F02: Correcciones Críticas y Filtros en Pantallas Existentes (`P-ADM-03..07`)

## 1. Objetivo del Sprint
Corregir los defectos funcionales de las pantallas ya existentes (`ADM-BUG-01..03`, `ADM-GAP-01..02`) e integrar `AdminFilterBarComponent` y `AdminConfirmReasonModalComponent`.

## 2. Alcance
* **Incluido:**
  - `P-ADM-06` (`/admin/users`): cambiar `'SUSPENDIDO'` → `'BLOQUEADO'`, abrir modal de motivo al bloquear y añadir filtros por búsqueda/rol/estado.
  - `P-ADM-03` (`/admin/subscriptions`): mostrar badge explícito `Simulación Comercial` y reflejar `GRE OFF` en `PRO_FACTURACION` / `GRE ON` en `ENTERPRISE_SUNAT` + filtro por plan/estado.
  - `P-ADM-04` (`/admin/products`): mostrar columna `Proveedor` (`proveedorRazonSocial`) y pedir motivo opcional en modal al pulsar `Ocultar`.
  - `P-ADM-05` (`/admin/providers`): añadir búsqueda/filtro y enlace `Ver Ficha` → `/admin/providers/:id`.
  - `P-ADM-07` (`/admin/orders`): añadir búsqueda/filtro por estado y enlace `Ver Detalle` → `/admin/orders/:id`.

## 3. Escenarios Given-When-Then
* **E1:** Dado un usuario `CLIENTE` activo en `/admin/users`, cuando el admin pulsa `Bloquear`, ingresa motivo y confirma, entonces se envía `{"estado":"BLOQUEADO","motivo":"..."}` y la fila actualiza su badge a `BLOQUEADO`.
* **E2:** Dado `/admin/subscriptions`, cuando se guarda `PRO_FACTURACION`, entonces el badge muestra `SUNAT ON` y `GRE OFF`.

## 4. Definition of Done (DoD)
- [ ] `npm.cmd run build` limpio (`0` errores).
- [ ] Verificación de 4 estados visuales y modo claro/oscuro en `P-ADM-03..07`.
