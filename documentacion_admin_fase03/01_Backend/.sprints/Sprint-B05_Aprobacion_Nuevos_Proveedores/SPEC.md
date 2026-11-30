# SPEC — Sprint-B05: Aprobación de Solicitudes de Nuevos Proveedores (`P-ADM-13`)

## 1. Objetivo del Sprint
Implementar la bandeja administrativa de evaluación, aprobación y rechazo de solicitudes de nuevos proveedores sin alterar los flujos existentes de `register-company` ni `activate`.

## 2. Alcance
* **Incluido:**
  - `GET /api/v1/admin/provider-applications?estado=&search=`
  - `PATCH /api/v1/admin/provider-applications/{id}/approve` (verifica que el RUC no esté duplicado, crea/verifica `PerfilProveedor`, actualiza rol a `PROVEEDOR`, crea suscripción inicial simulada y marca solicitud `APROBADA`).
  - `PATCH /api/v1/admin/provider-applications/{id}/reject` (exige `motivo` no vacío y marca solicitud `RECHAZADA`).
  - Seeder idempotente de 3 solicitudes de ejemplo (`2 PENDIENTE`, `1 APROBADA`) en `AdminAnalyticsSeeder` para demo inmediata.
* **Fuera de alcance:** Modificar `AuthController.registerCompany` o `ProviderProfileController.activate`.

## 3. Escenarios Given-When-Then
* **E1:** Dado una solicitud `PENDIENTE` con RUC único, cuando se aprueba, entonces responde `200 OK`, crea `PerfilProveedor` verificado y marca `estado = APROBADA`.
* **E2:** Dado una solicitud `PENDIENTE` cuyo RUC ya pertenece a otro proveedor activo, cuando se intenta aprobar, entonces responde `409 Conflict`.
* **E3:** Dado una solicitud `PENDIENTE`, cuando se rechaza sin `motivo`, responde `400 Bad Request`; con `motivo` válido responde `200 OK` con `estado = RECHAZADA`.

## 4. Definition of Done (DoD)
- [ ] Tests JUnit cubriendo `E1`, `E2` y `E3` en verde.
- [ ] `CompanyRegistrationTest`, `ProviderProfileControllerTest` y `SecurityAuthorizationTest` intactos y en verde.
