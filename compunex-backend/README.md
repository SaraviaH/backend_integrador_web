# COMPUNEX B2B — Back-end (Spring Boot API REST)

> **Stack:** Java 21 (LTS) | Spring Boot 3.5.16 | Spring Security 6 + JWT | Spring Data JPA | MySQL 8.0 | Swagger/OpenAPI | Docker (Render)

---

## 1. Requisitos Previos

1. **JDK 21 (LTS)** instalado y configurado en `JAVA_HOME`.
2. **MySQL 8.0** (en local para el perfil `local`, o conexión directa a **Enzonic MySQL 8.0** configurada por defecto para Render).
3. **IDE recomendado:** IntelliJ IDEA, VS Code o Apache NetBeans (también puede ejecutarse directamente con Maven Wrapper `mvnw`).

---

## 2. Configuración de Base de Datos (MySQL 8.0)

### Producción / Cloud (Render + Enzonic MySQL)
Por defecto, `application.properties` apunta a **Enzonic MySQL 8.0** (esquema `main`, `sslMode=REQUIRED`) y escucha en `${PORT:8080}` para despliegue directo en Render con `Dockerfile`.

### Desarrollo Local (`--spring.profiles.active=local`)
1. Abre **MySQL Workbench**, **DBeaver** o consola `mysql`.
2. Crea la base de datos y usuario local:
   ```sql
   CREATE DATABASE IF NOT EXISTS compunex_b2b CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER IF NOT EXISTS 'compunex_app'@'localhost' IDENTIFIED BY 'CompunexLocal2026!';
   GRANT ALL PRIVILEGES ON compunex_b2b.* TO 'compunex_app'@'localhost';
   FLUSH PRIVILEGES;
   ```
3. No es necesario crear tablas manualmente: Hibernate/JPA (`spring.jpa.hibernate.ddl-auto=update`) genera las 14 tablas automáticamente y `DataInitializer` + `AdminAnalyticsSeeder` cargan datos semilla idempotentes al arrancar.

---

## 3. Perfiles y Variables de Entorno

El proyecto cuenta con configuración base y perfiles en `src/main/resources/`:
* `application.properties` (configuración por defecto lista para Render + Enzonic MySQL `main` sin requerir perfil explícito)
* `application-local.yml` (perfil opt-in para desarrollo local en `localhost:3306/compunex_b2b`)
* `application-prod.yml` (perfil explícito de producción para Render + Enzonic MySQL)

Variables de entorno soportadas:

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `PORT` | Puerto HTTP del servidor (Render inyecta este valor) | `8080` |
| `DB_URL` | URL JDBC de MySQL 8.0 | Enzonic `main` (o `localhost:3306/compunex_b2b` en perfil `local`) |
| `DB_USER` | Usuario de base de datos MySQL | `u_qa4pz3j3tt` (o `compunex_app` en perfil `local`) |
| `DB_PASSWORD` | Contraseña de base de datos MySQL | *(configurada por variable de entorno)* |
| `JWT_SECRET` | Clave secreta HMAC para firmar tokens JWT | *(clave por defecto / variable de entorno)* |
| `JWT_EXPIRATION_MS` | Expiración del token en milisegundos | `86400000` (24 horas) |
| `MEDIA_UPLOAD_DIR` | Carpeta para imágenes subidas | `uploads` |

Ejemplo para iniciar con perfil local en PowerShell:
```powershell
cd compunex-backend
$env:SPRING_PROFILES_ACTIVE="local"
.\mvnw.cmd spring-boot:run
```

---

## 4. Despliegue en Render y Front-end en Netlify

* **Render (Back-end):** Usa `compunex-backend/Dockerfile` y el arranque por defecto (`java -jar app.jar` con `server.port=${PORT:8080}` y Enzonic MySQL).
* **Netlify (Front-end):** Configurado en `compunex-frontend/netlify.toml` y `environment.prod.ts` apuntando a la API desplegada en Render.

Una vez iniciado en local, el servidor escuchará en **`http://localhost:8080`**:
* **Swagger UI:** `http://localhost:8080/swagger-ui.html`
* **OpenAPI JSON:** `http://localhost:8080/api-docs`

---

## 5. Ejecutar Pruebas Automatizadas (JUnit 5 + H2)

Las pruebas unitarias, `@WebMvcTest`, `@DataJpaTest` y de seguridad JWT usan base de datos en memoria **H2**, por lo que no modifican MySQL:

```powershell
cd compunex-backend
.\mvnw.cmd test
```

---

## 6. Estructura de Paquetes

```text
src/main/java/com/compunex/b2b/
├── aop/             # @Auditable y AuditAspect (persistencia en registros_auditoria)
├── config/          # SecurityConfig, OpenApiConfig, DataInitializer, AdminAnalyticsSeeder
├── exception/       # GlobalExceptionHandler
├── security/        # JwtTokenProvider, JwtAuthenticationFilter, CustomUserDetailsService
└── modules/
    ├── admin/       # Dashboards (20 KPIs), auditoría, configuración, solicitudes de proveedores, reportes CSV
    ├── auth/        # Login, registro de empresa, sesión (/me), cambio de contraseña
    ├── catalogo/    # Categorías (público + CRUD Admin), productos de proveedor y moderación Admin
    ├── ordenes/     # Carrito, checkout Split Order, subórdenes y ventas de proveedor
    ├── media/       # Subida y consulta de imágenes
    └── perfiles/    # PerfilProveedor (consulta, activación y edición PUT /providers/me/profile)
```

---

## 7. Documentación Complementaria

* Contratos de API y guías: `docs/`
* Colección Postman: `../Pruebas unitarias/COMPUNEX_B2B_API_Completa.postman_collection.json`
* Documentación de cambios y pruebas Postman: [docs/06_DOCUMENTACION_CAMBIOS_Y_PRUEBAS_POSTMAN.md](docs/06_DOCUMENTACION_CAMBIOS_Y_PRUEBAS_POSTMAN.md)
