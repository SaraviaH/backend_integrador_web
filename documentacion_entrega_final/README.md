# COMPUNEX B2B — Documentación Final de Entrega (Grupo 02)

> **Curso:** Desarrollo Web Integrado — Sección 48942 (UTP)  
> **Proyecto:** COMPUNEX B2B — Plataforma Mayorista de Hardware y Gestión SaaS  
> **Arquitectura real implementada:** Cliente–Servidor (`Angular 18` + `Spring Boot 3.5.16` + `Java 21` + `MySQL 8.0` + `JWT`)  
> **Propósito de esta carpeta:** Consolidar la documentación técnica **actualizada al estado real del código fuente**, con foco especial en la implementación completa del **Módulo Administrador** (`/admin/*` y `/api/v1/admin/*`), las pruebas automatizadas y el cumplimiento de la rúbrica de evaluación.

---

## 1. Índice de Documentos

| # | Documento | Contenido Principal |
| :---: | :--- | :--- |
| **00** | [`README.md`](README.md) | Resumen ejecutivo, credenciales de prueba, stack real y mapa de navegación. |
| **01** | [`01_MODULO_ADMINISTRADOR.md`](01_MODULO_ADMINISTRADOR.md) | Documentación completa del **Rol Administrador**: 7 vistas Angular, gráficas SVG, Centro de Reportes CSV/PDF, Suscripciones SaaS SUNAT, moderación de productos, verificación de proveedores, gestión de usuarios, auditoría de órdenes y los 13 endpoints REST. |
| **02** | [`02_ARQUITECTURA_Y_BASE_DE_DATOS_MYSQL.md`](02_ARQUITECTURA_Y_BASE_DE_DATOS_MYSQL.md) | Arquitectura en capas (`6` módulos Spring Boot), seguridad JWT/RBAC, flujo *Split Order* + Pasarela B2B + Facturación SUNAT/GRE y modelo relacional **MySQL 8.0** (`compunex_b2b`). |
| **03** | [`03_ENDPOINTS_REST_Y_RUTAS_ANGULAR.md`](03_ENDPOINTS_REST_Y_RUTAS_ANGULAR.md) | Inventario completo y verificado de los controladores REST (`/api/v1/*`) y rutas de la SPA Angular (`app.routes.ts`). |
| **04** | [`04_PRUEBAS_DESPLIEGUE_Y_CHECKLIST_RUBRICA.md`](04_PRUEBAS_DESPLIEGUE_Y_CHECKLIST_RUBRICA.md) | Guía rápida de ejecución local, suite de pruebas JUnit + compilación Angular, y lista de cotejo 20/20 basada en `Rubrica.pdf` y reglas de empaquetado. |

---

## 2. Credenciales de Acceso Verificadas (`DataInitializer` y Seeders)

| Rol | Correo | Contraseña | Acceso Principal |
| :--- | :--- | :--- | :--- |
| **ADMINISTRADOR (`ADMIN`)** | `admin@compunex.com` | `AdminPassword2026!` | `http://localhost:4200/admin/dashboard` |
| **PROVEEDOR (`PROVEEDOR`)** | `ventas.mayoristas@technova.com` | `PasswordMayorista123!` | `http://localhost:4200/panel/dashboard` |
| **CLIENTE (`CLIENTE`)** | `compras@comercialtech.pe` *(o registro nuevo en `/auth/registro-empresa`)* | `ClienteB2B2026!` | `http://localhost:4200/catalog` |

---

## 3. URLs del Sistema Local

* **Front-end Angular 18:** `http://localhost:4200`
* **Consola Administrativa:** `http://localhost:4200/admin/dashboard`
* **API Back-end Spring Boot:** `http://localhost:8080/api/v1`
* **Swagger UI (OpenAPI):** `http://localhost:8080/swagger-ui.html`
* **OpenAPI JSON:** `http://localhost:8080/api-docs`

---

## 4. Equipo Integrante — Grupo 02

* Sivipaucar Quispe, Edison Edgar
* Saravia Humana, José Manuel Elias
* Rosales Miranda, Owen Sebastian
* Rodríguez Lapa, Yussef Amir
* Rodríguez Guevara, Eudes
* Yarleque Valladolid, Guadalupe Jamile
