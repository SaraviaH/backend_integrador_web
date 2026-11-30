# SPEC — Sprint-G_Final_Admin_E2E: Integración End-to-End y Certificación Final

## 1. Objetivo del Sprint
Validar en vivo la integración completa del Front-end Angular (`:4200`) contra el Back-end Spring Boot (`:8080`) y MySQL 8.0 (`compunex_b2b`) recorriendo las **15 pantallas del Administrador**, sus **20 KPIs** y verificando **cero regresiones** en los flujos de Cliente y Proveedor.

## 2. Alcance
* **Dependencias:** `Sprint-B_Audit_Gate1` ✅ y `Sprint-F_Audit_Gate2` ✅.
* **Verificaciones:**
  1. Suite completa Back-end (`.\mvnw.cmd test` — 100% verde).
  2. Build de producción Front-end (`npm.cmd run build` — 0 errores).
  3. Recorrido E2E autenticado como `admin@compunex.com`: los 3 dashboards (`P-ADM-01A/B/C`), descarga de los 4 CSV, bloqueo/reactivación de usuario, verificación de proveedor, aprobación/rechazo de solicitud en `P-ADM-13`, moderación con motivo, creación de categoría, consulta de auditoría y guardado de configuración.
  4. Smoke test de no-regresión como `PROVEEDOR` (`/panel/dashboard`) y `CLIENTE` (`/catalog`).

## 3. Escenarios Given-When-Then
* **E1 (Recorrido Completo Admin):** Dado Back-end y Front-end activos con MySQL, cuando el Administrador recorre las 15 pantallas, entonces todas cargan con HTTP `200`, `0` errores de consola JS y datos consistentes.
* **E2 (Aislamiento RBAC):** Dado un usuario `PROVEEDOR` o `CLIENTE`, cuando intenta acceder a `/admin/**` o `/api/v1/admin/**`, entonces recibe redirección a `/forbidden` en UI y `403 Forbidden` en API.

## 4. Definition of Done (DoD)
- [ ] `.\mvnw.cmd test` 100% verde (`0` fallos, `0` omitidos).
- [ ] `npm.cmd run build` exitoso (`0` errores).
- [ ] `0` errores HTTP `>= 400` inesperados y `0` errores de consola en las 15 pantallas.
- [ ] `MEMORY_GENERAL.md` actualizado con resultados finales.
