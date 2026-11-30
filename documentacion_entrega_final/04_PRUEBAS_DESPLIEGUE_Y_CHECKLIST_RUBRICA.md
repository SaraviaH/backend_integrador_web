# 04. Pruebas, Despliegue Local y Cumplimiento de Rúbrica

---

## 1. Requisitos e Instalación Local

1. **Java JDK 21+** (`JAVA_HOME` configurado) y **Maven Wrapper** (`mvnw.cmd` incluido).
2. **MySQL 8.0** activo en puerto `3306`.
   - Usuario dedicado distinto de `root`: `compunex_app` (contraseña por defecto en `application.properties`: `98306001`).
   - Base de datos: `compunex_b2b` (se crea automáticamente con `createDatabaseIfNotExist=true` si tiene permisos, o mediante `CREATE DATABASE compunex_b2b;`).
3. **Node.js 20+ / npm** para el cliente Angular `18.2`.

---

## 2. Arranque del Proyecto

### Back-end (`compunex-backend`)
```powershell
cd compunex-backend
.\mvnw.cmd spring-boot:run
```
* Al iniciar, `DataInitializer` y `AdminAnalyticsSeeder` crean usuarios iniciales, catálogo de hardware, suscripciones SaaS y 18 órdenes históricas para analítica.
* Disponible en `http://localhost:8080` (`Swagger UI`: `http://localhost:8080/swagger-ui.html`).

### Front-end (`compunex-frontend`)
```powershell
cd compunex-frontend
npm install
npm start
```
* Disponible en `http://localhost:4200`.

---

## 3. Verificación de Calidad (Tests y Build)

* **Suite Back-end (`JUnit 5 + MockMvc + H2 en memoria`):**
  ```powershell
  cd compunex-backend
  .\mvnw.cmd test
  ```
  Incluye pruebas de seguridad JWT, controladores de autenticación, catálogo, órdenes Split Order, perfil de proveedor, auditoría AOP, moderación administrativa (`AdminProductoControllerTest`) y consola administrativa (`AdminPanelControllerTest`).
* **Compilación Front-end (`Angular CLI`):**
  ```powershell
  cd compunex-frontend
  npm run build
  ```

---

## 4. Matriz de Cumplimiento — Rúbrica ATF3 (`Rubrica.pdf` — 20 puntos)

| Ítem | Criterio de Rúbrica | Pts | Evidencia Real en Repositorio |
| :---: | :--- | :---: | :--- |
| **1** | Organización Front-end (`feature-based` y `kebab-case`) | 1 | `compunex-frontend/src/app/{core,features,layout,shared}` con rutas y carpetas en `kebab-case`. |
| **2** | Organización Back-end por capas (`controller`, `service`, etc.) | 1 | `compunex-backend/src/main/java/com/compunex/b2b/modules/{auth,perfiles,catalogo,media,ordenes,admin}`. |
| **3** | Variables de entorno Front-end (`environment.ts` / `prod`) | 1 | `src/environments/environment*.ts` con `fileReplacements` en `angular.json`. |
| **4** | Variables de entorno Back-end (propiedades/perfiles) | 1 | `application.properties` usando `${DB_URL:...}`, `${DB_USER:...}`, `${JWT_SECRET:...}`, `${MEDIA_UPLOAD_DIR:...}`. |
| **5** | Implementación JWT en Back-end (filtros, validación, expiración) | 1 | `JwtTokenProvider`, `JwtAuthenticationFilter` y `SecurityConfig`. |
| **6** | Inicio de sesión funcional con emisión JWT | 1 | `AuthController` (`/login`) + `LoginComponent` + `authInterceptor` conectados en vivo (`useMock: false`). |
| **7** | Operaciones CRUD completas + pruebas JUnit | 2 | CRUD completo de productos, perfiles, suscripciones y órdenes + suite JUnit (`.\mvnw.cmd test`). |
| **8** | Consumo de API desde Angular y renderizado | 2 | Servicios HTTP tipados (`AdminApiService`, `CatalogApiService`, `OrderApiService`, `ProviderApiService`). |
| **9** | Conexión MySQL con usuario distinto de `root` | 1 | `com.mysql:mysql-connector-j` y usuario dedicado `compunex_app` en `application.properties`. |
| **10** | Manejo de errores Back y Front (`404`, toasts, handler global) | 2 | `GlobalExceptionHandler` + `errorInterceptor`, `ToastStateService`, `/forbidden` y `/404` (`**`). |
| **11** | Interfaz intuitiva, responsiva y framework CSS | 2 | Tailwind CSS `3.4.19`, modo claro/oscuro, sidebars responsivos y gráficas SVG. |
| **12** | Documentación `README.md` de instalación y uso | 1 | `README.md` raíz, Back-end, Front-end y carpeta `documentacion_entrega_final/`. |
| **13** | Plan de desarrollo entregado en PDF | 2 | Archivo nombrado `PF_GRUPO_02.pdf` generado con carátula, cronograma, metodología y roles. |
| **14** | Sustentación en vivo | 2 | Demostración integral de flujos Cliente, Proveedor y **Administrador**. |

---

## 5. Reglas de Empaquetado Final (Cero Penalidades)

Subir los **3 archivos por separado** (sin contraseña, peso total `< 500 MB`, **no** meter los 3 dentro de otro `.zip`/`.rar`):
1. `PF_GRUPO_02.pdf` — Informe / Plan de desarrollo exportado a PDF.
2. `PF_BC_GRUPO_02.zip` *(o `.rar`)* — Carpeta `compunex-backend` (omitiendo `target/` para aligerar).
3. `PF_FR_GRUPO_02.zip` *(o `.rar`)* — Carpeta `compunex-frontend` (**omitiendo `node_modules/` y `dist/`**).
