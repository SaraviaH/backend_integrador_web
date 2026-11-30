# MEMORY_FRONTEND.md — Bitácora Técnica Front-end

* **Línea base:** `7` pantallas del Administrador activas en `compunex-frontend`, sidebar con `/images/sidebar-bg.jpg` + degradado en Admin y Proveedor, `ng build` limpio (`0` errores).
* **Estado final Gate 2:** `15/15` pantallas del Administrador activas con rutas lazy, `npm.cmd run build` limpio (`0` errores, `0` warnings).
* **Reglas obligatorias de consistencia:**
  1. Usar solo clases estándar de Tailwind v3 (`lg:w-64`, `w-full`, etc.; nunca clases inexistentes como `w-68`).
  2. En `AdminSidebarComponent`, no combinar `fixed lg:static` con `relative` en el mismo `<aside>` (el contenedor interno lleva `relative overflow-hidden`).
  3. Usar `whitespace-nowrap` en valores monetarios `S/ ...` dentro de KPI cards y columnas de tabla.
  4. Etiquetar visiblemente `P-ADM-03` como **Simulación Comercial SaaS** (sin integración SUNAT real).
