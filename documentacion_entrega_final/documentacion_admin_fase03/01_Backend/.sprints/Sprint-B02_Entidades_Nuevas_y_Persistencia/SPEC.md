# SPEC — Sprint-B02: Entidades Nuevas, Tablas MySQL y `AuditAspect` Persistente

## 1. Objetivo del Sprint
Implementar las 3 nuevas entidades/repositorios JPA (`SolicitudProveedor`, `RegistroAuditoriaAdmin`, `ConfiguracionPlataforma`), añadir `motivo_moderacion` en `Producto` y conectar `AuditAspect` a MySQL manteniendo 100% retrocompatibilidad con `AuditAspectTest`.

## 2. Alcance
* **Incluido:**
  - Completar los 4 archivos actualmente vacíos (`0 bytes`): `ConfiguracionPlataforma.java`, `RegistroAuditoriaAdmin.java`, `ConfiguracionPlataformaRepository.java`, `RegistroAuditoriaAdminRepository.java`.
  - Crear `SolicitudProveedor.java` (`@Table(name = "solicitudes_proveedor")`) y `SolicitudProveedorRepository.java`.
  - Agregar `@Column(name = "motivo_moderacion", length = 255) private String motivoModeracion;` en `Producto.java`.
  - Conectar `AuditAspect.java` con `@Autowired(required = false)` sobre `RegistroAuditoriaAdminRepository` + constructor vacío `public AuditAspect() {}` + guarda `if (repo != null)` dentro de `try/catch`.
* **Fuera de alcance:** Controladores HTTP y vistas Front-end.

## 3. Reglas de Cero Ruptura
* `AuditAspectTest` instancia `new AuditAspect()` sin argumentos → **obligatorio conservar constructor por defecto**.
* Un fallo al escribir en `registros_auditoria` nunca debe revertir ni fallar la transacción principal.

## 4. Escenarios Given-When-Then
* **E1:** Dado el arranque con H2/MySQL, cuando Hibernate valida/crea esquema, entonces existen las tablas `solicitudes_proveedor`, `registros_auditoria`, `configuracion_plataforma` y columna `productos.motivo_moderacion`.
* **E2:** Dado `AuditAspectTest` existente, cuando se ejecuta sin Spring Context (`new AuditAspect()`), entonces pasa 100% sin NPE.
* **E3:** Dado un método anotado con `@Auditable` en contexto Spring, cuando se invoca, entonces persiste una fila en `registros_auditoria` con `usuarioCorreo`, `accion`, `resultado` y `duracionMs`.

## 5. Definition of Done (DoD)
- [ ] Cero archivos `.java` vacíos en `modules/admin/`.
- [ ] Tests de repositorio/aspecto en verde + `.\mvnw.cmd test` 100% verde.
