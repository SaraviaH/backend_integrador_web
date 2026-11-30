# SPEC — Sprint-F08: Aprobación de Nuevos Proveedores (`P-ADM-13`)

## 1. Objetivo del Sprint
Implementar la bandeja `/admin/provider-applications` (`AdminProviderApplicationsComponent`) para evaluar, aprobar o rechazar solicitudes de incorporación de nuevos proveedores mayoristas.

## 2. Alcance
* **Incluido:**
  - Ruta lazy `/admin/provider-applications` en `app.routes.ts` + acceso en `AdminSidebarComponent`.
  - Tabs de estado (`PENDIENTE`, `APROBADA`, `RECHAZADA`) con contador numérico.
  - Tarjetas / tabla `.b2b-table` con Razón Social, Nombre Comercial, RUC, ciudad, dirección, teléfono, correo, experiencia y fecha de solicitud.
  - Botón `Aprobar` (`PATCH .../approve`) y botón `Rechazar` abriendo `AdminConfirmReasonModalComponent` con motivo obligatorio (`PATCH .../reject`).

## 3. Escenarios Given-When-Then
* **E1:** Dado una solicitud en tab `PENDIENTE`, cuando el admin aprueba, entonces pasa a `APROBADA` y muestra toast confirmando creación de perfil proveedor.
* **E2:** Dado una solicitud en tab `PENDIENTE`, cuando el admin rechaza ingresando motivo, entonces pasa a `RECHAZADA` mostrando el motivo registrado.

## 4. Definition of Done (DoD)
- [ ] `npm.cmd run build` limpio (`0` errores).
- [ ] Prevención de doble clic (`busyId`) y manejo de `409 Conflict` (RUC duplicado).
