# 03. Construcción y Desarrollo — Incremento Módulo Administrador (COMPUNEX B2B)

> **Metodología:** `Metodologia_SDLC_GitFlow_IA` — **Fase 03 (Solo Incremento Faltante: Back-end + Front-end)**  
> **Rama de trabajo:** `edisonDev`  
> **Fuente de verdad congelada:** [`../documentacion_admin_fase02/`](../documentacion_admin_fase02/README.md) (Quality Gate ✅ Aprobado)  
> **Regla de Oro:** **Cero líneas de código sin un `SPEC.md` aprobado.** No se repiten módulos ya terminados (Cliente, Proveedor, Auth, Split Order); todos los sprints cubren **exclusivamente** las correcciones, mejoras, 2 dashboards nuevos y 6 pantallas nuevas del Administrador.

---

## 1. Dimensionamiento del Incremento (Cero Placeholders)

* **Pista Back-end (`01_Backend/.sprints/`):** **8 Sprints** (`Sprint-B01` a `Sprint-B07` + `Sprint-B_Audit_Gate1`) para cubrir 3 bugs críticos, 3 tablas nuevas, 14 endpoints nuevos, 5 modificados y pruebas JUnit.
* **Pista Front-end (`02_Frontend/.sprints/`):** **10 Sprints** (`Sprint-F01` a `Sprint-F09` + `Sprint-F_Audit_Gate2`) para cubrir moléculas compartidas, correcciones en pantallas existentes, 2 dashboards nuevos (`P-ADM-01B/C`) y 6 pantallas nuevas (`P-ADM-08..13`).
* **Convergencia E2E (`.sprints_generales/`):** **1 Sprint Final** (`Sprint-G_Final_Admin_E2E`) para smoke tests cruzados Front Real ↔ Back Real ↔ MySQL `compunex_b2b`.

---

## 2. Mapa de Archivos de la Fase 03

| Ruta | Propósito |
| :--- | :--- |
| [`BACKLOG_GENERAL.md`](BACKLOG_GENERAL.md) | Tablero macro de los **19 sprints** (Back-end, Front-end y E2E) con dependencias y criterios de salida. |
| [`MEMORY_GENERAL.md`](MEMORY_GENERAL.md) | Bitácora viva de estado de la Fase 03 y registro de Quality Gates. |
| [`01_Backend/BACKLOG_BACKEND.md`](01_Backend/BACKLOG_BACKEND.md) | Backlog detallado de `Sprint-B01` a `Sprint-B_Audit_Gate1` y enlace a cada `SPEC.md`. |
| [`01_Backend/MEMORY_BACKEND.md`](01_Backend/MEMORY_BACKEND.md) | Bitácora técnica Back-end (reglas de retrocompatibilidad y lecciones). |
| [`02_Frontend/BACKLOG_FRONTEND.md`](02_Frontend/BACKLOG_FRONTEND.md) | Backlog detallado de `Sprint-F01` a `Sprint-F_Audit_Gate2` y enlace a cada `SPEC.md`. |
| [`02_Frontend/MEMORY_FRONTEND.md`](02_Frontend/MEMORY_FRONTEND.md) | Bitácora técnica Front-end (paleta COMPUNEX, Atomic Design y estados UI). |
| [`.sprints_generales/Sprint-G_Final_Admin_E2E/SPEC.md`](.sprints_generales/Sprint-G_Final_Admin_E2E/SPEC.md) | Especificación de integración y pruebas E2E en vivo. |
