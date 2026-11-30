# 01_Backend — Pista de Construcción Back-end (Incremento Administrador)

* **Tecnología:** Spring Boot `3.5.16` · Java `21` · Spring Security `6` + JWT · Spring Data JPA · MySQL `8.0` · JUnit 5 + MockMvc + H2.
* **Normas de Ingeniería:**
  - Controladores delgados (SRP): solo validación HTTP y delegación al servicio.
  - Inyección por constructor (`@RequiredArgsConstructor`), salvo `@Autowired(required = false)` en `AuditAspect` para retrocompatibilidad con `AuditAspectTest`.
  - Todo endpoint bajo `/api/v1/admin/**` protegido con `@PreAuthorize("hasRole('ADMIN')")`.
  - Cada sprint incluye pruebas JUnit dedicadas antes de marcarse `Done`.
