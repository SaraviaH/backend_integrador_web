# SPEC — Sprint-G01_Cierre_Sistema_General: Brechas Globales del Sistema (Fuera de Admin)

## 1. Objetivo del Sprint
Cerrar las brechas detectadas en el sistema general (perfiles Spring Boot `dev`/`prod`, actualización de `README.md` a MySQL 8.0, edición de perfil de proveedor y colección Postman) para asegurar cumplimiento 20/20 de `Rubrica.pdf`.

## 2. Alcance
* **Incluido:**
  1. **Perfiles Back-end seguros para Render (`Rubrica.pdf` Ítem 4):** mantener intactos `compunex-backend/Dockerfile`, `netlify.toml`, `environment.prod.ts` y los defaults de `application.properties` (`server.port=${PORT:8080}`, Enzonic MySQL `main`). Crear `application-local.yml` (activación explícita `--spring.profiles.active=local` para desarrollo local `localhost:3306/compunex_b2b`) y `application-prod.yml` **sin** colocar `spring.profiles.active=dev` por defecto en `application.properties`.
  2. **READMEs sincronizados (`Rubrica.pdf` Ítem 12):** actualizar `integrador_web/README.md` y `compunex-backend/README.md` reemplazando referencias a PostgreSQL por **MySQL 8.0** (Enzonic en producción / `compunex_app` en local), despliegue Render + Netlify y el Módulo Administrador.
  3. **Edición de Perfil Proveedor:** agregar `PUT /api/v1/providers/me/profile` en `ProviderProfileController` + prueba JUnit en `ProviderProfileControllerTest` + conexión en `ProviderCompanyProfileComponent`.
  4. **Colección Postman:** agregar carpeta *12. Panel Administrativo* en `Pruebas unitarias/COMPUNEX_B2B_API_Completa.postman_collection.json`.
* **Fuera de alcance:** Modificar `Dockerfile`, `netlify.toml`, `environment.prod.ts` o credenciales de despliegue Render/Enzonic; funcionalidades nuevas del Administrador (cubiertas en `Sprint-B01..B07` y `Sprint-F01..F09`).

## 3. Escenarios Given-When-Then
* **E1 (Cero ruptura en Render):** Dado el arranque por defecto (`java -jar app.jar` sin perfil), entonces Spring Boot lee `application.properties` intacto (`${PORT:8080}` y `${DB_URL}` Enzonic).
* **E2 (Perfil local opt-in):** Dado `SPRING_PROFILES_ACTIVE=local`, cuando arranca Spring Boot en local, entonces carga `application-local.yml` apuntando a `localhost:3306/compunex_b2b` (`compunex_app`).
* **E3:** Dado un proveedor autenticado, cuando envía `PUT /api/v1/providers/me/profile` con teléfono y descripción actualizados, entonces persiste en `perfiles_proveedor` y responde `200 OK`.

## 4. Definition of Done (DoD)
- [ ] `Dockerfile`, `netlify.toml`, `environment.prod.ts` y defaults de `application.properties` 100% intactos.
- [ ] `application-local.yml` y `application-prod.yml` creados y probados sin afectar el arranque por defecto.
- [ ] `README.md` raíz y Back-end 100% alineados a MySQL 8.0 y despliegue Render/Netlify.
- [ ] `PUT /api/v1/providers/me/profile` con test JUnit en verde.
- [ ] Colección Postman actualizada y válida en JSON.
