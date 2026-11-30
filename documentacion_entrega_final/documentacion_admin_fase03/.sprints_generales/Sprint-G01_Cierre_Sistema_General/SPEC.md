# SPEC — Sprint-G01_Cierre_Sistema_General: Brechas Globales del Sistema (Fuera de Admin)

## 1. Objetivo del Sprint
Cerrar las brechas detectadas en el sistema general (perfiles Spring Boot `dev`/`prod`, actualización de `README.md` a MySQL 8.0, edición de perfil de proveedor y colección Postman) para asegurar cumplimiento 20/20 de `Rubrica.pdf`.

## 2. Alcance
* **Incluido:**
  1. **Perfiles Back-end (`Rubrica.pdf` Ítem 4):** crear `application-dev.yml` y `application-prod.yml` en `compunex-backend/src/main/resources/` y activar `spring.profiles.active=${SPRING_PROFILES_ACTIVE:dev}` en `application.properties`.
  2. **READMEs sincronizados (`Rubrica.pdf` Ítem 12):** actualizar `integrador_web/README.md` y `compunex-backend/README.md` reemplazando referencias a PostgreSQL por **MySQL 8.0 (`compunex_b2b`, usuario `compunex_app`)** e incluyendo el Módulo Administrador.
  3. **Edición de Perfil Proveedor:** agregar `PUT /api/v1/providers/me/profile` en `ProviderProfileController` + prueba JUnit en `ProviderProfileControllerTest` + conexión en `ProviderCompanyProfileComponent`.
  4. **Colección Postman:** agregar carpeta *12. Panel Administrativo* en `Pruebas unitarias/COMPUNEX_B2B_API_Completa.postman_collection.json`.
* **Fuera de alcance:** Funcionalidades nuevas del Administrador (cubiertas en `Sprint-B01..B07` y `Sprint-F01..F09`).

## 3. Escenarios Given-When-Then
* **E1:** Dado `SPRING_PROFILES_ACTIVE=dev`, cuando arranca Spring Boot, entonces carga `application-dev.yml` y conecta a MySQL `localhost:3306/compunex_b2b` con `compunex_app`.
* **E2:** Dado un proveedor autenticado, cuando envía `PUT /api/v1/providers/me/profile` con teléfono y descripción actualizados, entonces persiste en `perfiles_proveedor` y responde `200 OK`.

## 4. Definition of Done (DoD)
- [ ] `application-dev.yml` y `application-prod.yml` creados y probados en arranque.
- [ ] `README.md` raíz y Back-end 100% alineados a MySQL 8.0.
- [ ] `PUT /api/v1/providers/me/profile` con test JUnit en verde.
- [ ] Colección Postman actualizada y válida en JSON.
