# SPEC — Sprint-F_Audit_Gate2: Certificación Front-end UI/UX (Quality Gate 2)

## 1. Objetivo del Sprint
Certificar que las **15 pantallas del Administrador** compilan sin errores, cumplen la paleta oficial COMPUNEX en modo claro y oscuro, implementan los 4 estados UI y no presentan desbordamientos ni errores de consola.

## 2. Lista de Verificación Obligatoria (Gate 2)
- [ ] `npm.cmd run build` en `compunex-frontend` termina con `0` errores y `0` warnings críticos.
- [ ] Todas las **15 pantallas** (`P-ADM-01A/B/C`, `P-ADM-02..13`) verificadas en viewport desktop (`1366x900`) y móvil (`375x812`).
- [ ] Sidebar con `/images/sidebar-bg.jpg` + degradado verificado en Admin y Proveedor.
- [ ] Cero emojis en UI (solo SVG Heroicons) y cero truncamientos en KPIs/tablas.
- [ ] `BACKLOG_FRONTEND.md` y `MEMORY_FRONTEND.md` actualizados a `Done`.
