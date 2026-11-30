# 02_Frontend — Pista de Construcción Front-end (Incremento Administrador)

* **Tecnología:** Angular `18.2` (Standalone Components + Signals) · TypeScript `5.5` · Tailwind CSS `3.4.19` · RxJS.
* **Normas de Ingeniería UI/UX:**
  - Paleta oficial COMPUNEX en modo claro y oscuro (`#F4F9FC` / `#061722`, `#FFFFFF` / `#0F3043`, `#CFE4EE` / `#1D4960`, `#1786B4` / `#4FB3DA`).
  - Iconografía 100% SVG Heroicons (cero emojis).
  - Todas las tablas usan `.b2b-table-wrapper` + `.b2b-table` con encabezados `bg-[#E1F2FA] dark:bg-[#114662]`.
  - Cada pantalla implementa los **4 estados obligatorios**: Carga (skeleton), Vacío, Error (con reintento) y Datos.
  - Todo tipo en `AdminApiService` es estricto (cero `any`), mapeado 1:1 a [`CONTRATOS_JSON.md`](../../documentacion_admin_fase02/05_Integracion_y_APIs/CONTRATOS_JSON.md).
