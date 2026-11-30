# SPEC — Sprint-B_Audit_Gate1: Certificación Back-end (Quality Gate 1)

## 1. Objetivo del Sprint
Certificar que la totalidad de los **27 endpoints del Administrador**, las **3 nuevas tablas MySQL** y la suite completa de pruebas JUnit pasan al `100%` sin regresiones antes de la convergencia E2E.

## 2. Lista de Verificación Obligatoria (Gate 1)
- [ ] `.\mvnw.cmd test` ejecutado y pasando al `100%` (`0` failures, `0` errors, `0` skipped).
- [ ] Arranque limpio contra MySQL 8.0 (`compunex_b2b`) sin errores Hibernate/Flyway.
- [ ] Verificación en vivo (`curl`/PowerShell/Swagger) de los 14 endpoints nuevos y 5 modificados con JWT `ADMIN` (`200`/`201`) y rechazo con JWT `CLIENTE`/`PROVEEDOR` (`403`).
- [ ] Verificación de que `P-ADM-03` no ejecuta llamadas externas (100% simulado).
- [ ] `BACKLOG_BACKEND.md` y `MEMORY_BACKEND.md` actualizados a `Done`.
