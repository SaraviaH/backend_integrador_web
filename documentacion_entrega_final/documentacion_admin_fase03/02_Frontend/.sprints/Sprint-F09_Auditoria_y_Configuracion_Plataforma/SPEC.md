# SPEC — Sprint-F09: Bitácora de Auditoría (`P-ADM-11`), Configuración (`P-ADM-12`) y CSV Auditoría

## 1. Objetivo del Sprint
Implementar las pantallas de gobierno `/admin/audit` (`AdminAuditComponent`) y `/admin/settings` (`AdminSettingsComponent`), y agregar la tarjeta de exportación `auditoria.csv` en `/admin/reports` (`P-ADM-02`).

## 2. Alcance
* **Incluido:**
  - `P-ADM-11` (`/admin/audit`): filtros por acción, usuario y resultado (`OK`/`ERROR`), tabla `.b2b-table` paginada en solo lectura con IP, timestamp, duración (`ms`) y botón `Exportar CSV`.
  - `P-ADM-12` (`/admin/settings`): formulario reactivo en 3 tarjetas (Parámetros Fiscales IGV/Comisión/TC, Tarifas Simuladas SaaS, Banner/Mantenimiento informativo) con validaciones numéricas y botón `Guardar Cambios`.
  - En `P-ADM-02` (`/admin/reports`): agregar 4ta tarjeta `Bitácora de Auditoría (.csv)` conectada a `downloadReport('audit')`.

## 3. Escenarios Given-When-Then
* **E1:** Dado `/admin/audit`, cuando el admin filtra por `ADMIN_PRODUCT_MODERATION`, entonces se muestran solo los eventos coincidentes y no existen botones de edición/borrado.
* **E2:** Dado `/admin/settings`, cuando el admin guarda un cambio válido de comisión (`4.0%`), entonces persiste y muestra toast de confirmación; con valor negativo bloquea el envío.

## 4. Definition of Done (DoD)
- [ ] `npm.cmd run build` limpio (`0` errores).
- [ ] Rutas lazy registradas en `app.routes.ts` y accesibles desde `AdminSidebarComponent`.
