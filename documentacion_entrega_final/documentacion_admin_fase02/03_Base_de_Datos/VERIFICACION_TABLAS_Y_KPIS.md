# 03. Base de Datos MySQL 8.0 — Verificación de Tablas y Mapeo de los 20 KPIs

> **Fase:** 02. Diseño (Verificación de Persistencia para Fase 03)  
> **Motor:** MySQL 8.0 — Producción/Cloud: **Enzonic MySQL** (`esquema main`, `sslMode=REQUIRED`, configurado en `application.properties` para Render) · Desarrollo Local (perfil `local` opt-in): `localhost:3306/compunex_b2b` (`compunex_app`).  
> **Nota de compatibilidad:** Las 3 tablas nuevas y la columna `motivo_moderacion` se crean automáticamente vía `spring.jpa.hibernate.ddl-auto=update` tanto en Enzonic (`main`) como en MySQL local (`compunex_b2b`) sin requerir intervención manual en Render.  
> **Resultado del análisis del código real (`compunex-backend`):**
> - **11 tablas** ya existen y están mapeadas con `@Entity`.
> - **3 tablas nuevas** faltan implementar en Fase 03 (`solicitudes_proveedor`, `registros_auditoria`, `configuracion_plataforma`).
> - **1 columna adicional** recomendada en tabla existente (`productos.motivo_moderacion`).
> - **19 de los 20 KPIs** ya pueden calcularse hoy con las tablas existentes; solo el **KPI-20** depende de la tabla nueva `solicitudes_proveedor`.

---

## 1. Inventario de Tablas Existentes (Verificadas en Código JPA)

| # | Tabla MySQL | Entidad Java | Columnas Clave Usadas por el Administrador | Estado |
| :-: | :--- | :--- | :--- | :-: |
| 1 | `usuarios` | `Usuario` | `id`, `nombre`, `correo`, `rol` (`ADMIN`/`PROVEEDOR`/`CLIENTE`), `estado` (`ACTIVO`/`INACTIVO`/`BLOQUEADO`), `motivo_estado`, `fecha_registro`, `ultimo_acceso` | ✅ Existe |
| 2 | `perfiles_proveedor` | `PerfilProveedor` | `id`, `usuario_id`, `identificacion_fiscal` (RUC), `razon_social`, `nombre_comercial`, `ciudad`, `verificado`, `destacado`, `calificacion`, `fecha_creacion` | ✅ Existe |
| 3 | `categorias` | `Categoria` | `id`, `nombre`, `icono`, `descripcion`, `estado` (`ACTIVA`/`INACTIVA`), `total_productos` | ✅ Existe |
| 4 | `subcategorias` | `Subcategoria` | `id`, `categoria_id`, `nombre` | ✅ Existe |
| 5 | `productos` | `Producto` | `id`, `proveedor_id`, `categoria_id`, `titulo`, `modelo_comercial`, `precio_unitario_ref`, `precio_total_ref`, `moneda`, `estado` (`ACTIVO`/`OCULTO_POR_ADMIN`/`DESHABILITADO_POR_PROVEEDOR`/`ELIMINADO_LOGICO`), `eliminado_por`, `fecha_eliminacion` | ✅ Existe *(+1 col)* |
| 6 | `imagenes_producto` | `ImagenProducto` | `id`, `producto_id`, `url_imagen`, `orden` | ✅ Existe |
| 7 | `producto_especificaciones` | `ProductoEspecificacion` | `id`, `producto_id`, `clave`, `valor` | ✅ Existe |
| 8 | `ordenes` | `Orden` | `id`, `codigo_orden`, `comprador_id`, `estado` (`PENDIENTE`/`PROCESANDO`/`PAGADO`/`CANCELADO`), `monto_subtotal`, `monto_igv`, `monto_total`, `ruc_receptor`, `razon_social_receptor`, `metodo_pago_simulado`, `codigo_autorizacion_pago`, `fecha_creacion` | ✅ Existe |
| 9 | `subordenes_factura` | `SubordenFactura` | `id`, `orden_id`, `proveedor_id`, `numero_comprobante`, `tipo_comprobante`, `estado` (`PENDIENTE_DESPACHO`/`EN_PREPARACION`/`DESPACHADO`/`ENTREGADO`/`CANCELADO`), `subtotal`, `igv`, `total`, `fecha_creacion`, `fecha_actualizacion` | ✅ Existe |
| 10 | `orden_items` | `OrdenItem` | `id`, `suborden_id`, `producto_id`, `cantidad`, `precio_unitario`, `subtotal` | ✅ Existe |
| 11 | `suscripciones_proveedor` | `SuscripcionProveedor` | `id`, `proveedor_id`, `plan`, `precio_mensual`, `moneda`, `estado`, `incluye_facturacion_sunat`, `incluye_guia_remision`, `fecha_inicio`, `fecha_vencimiento` *(simulado)* | ✅ Existe |

---

## 2. Tablas y Columnas Faltantes por Crear en Fase 03

### Tabla Nueva 1: `solicitudes_proveedor` (Para `P-ADM-13` y `KPI-20`)
> No existe entidad aún. Se crea en `modules/admin/entity/SolicitudProveedor.java`.

```sql
CREATE TABLE solicitudes_proveedor (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    razon_social VARCHAR(200) NOT NULL,
    nombre_comercial VARCHAR(200) NOT NULL,
    ruc VARCHAR(20) NOT NULL,
    correo_contacto VARCHAR(150) NOT NULL,
    telefono_contacto VARCHAR(30) NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    direccion VARCHAR(300) NOT NULL,
    anos_mercado VARCHAR(50),
    estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE', -- PENDIENTE | APROBADA | RECHAZADA
    motivo_rechazo VARCHAR(500),
    revisado_por BIGINT,
    fecha_solicitud TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_revision TIMESTAMP NULL,
    CONSTRAINT fk_sol_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);
```

### Tabla Nueva 2: `registros_auditoria` (Para `P-ADM-11`)
> **Hallazgo:** `AuditAspect.java` actualmente solo escribe en log de consola (`log.info("[AUDIT_LOG]...")`) y el archivo `RegistroAuditoriaAdmin.java` está vacío (`0 bytes`). En Fase 03 se implementa la entidad y se inyecta el repositorio en `AuditAspect`.

```sql
CREATE TABLE registros_auditoria (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    timestamp_evento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ip_origen VARCHAR(64),
    usuario_correo VARCHAR(150) NOT NULL,
    accion VARCHAR(100) NOT NULL,
    metodo VARCHAR(255),
    parametros TEXT,
    resultado VARCHAR(255) NOT NULL,
    duracion_ms BIGINT NOT NULL DEFAULT 0
);
```

### Tabla Nueva 3: `configuracion_plataforma` (Para `P-ADM-12`)
> **Hallazgo:** El archivo `ConfiguracionPlataforma.java` está vacío (`0 bytes`). Se implementa tabla singleton (`id = 1`) en Fase 03.

```sql
CREATE TABLE configuracion_plataforma (
    id BIGINT PRIMARY KEY DEFAULT 1,
    igv_porcentaje DECIMAL(5,2) NOT NULL DEFAULT 18.00,
    comision_marketplace_porcentaje DECIMAL(5,2) NOT NULL DEFAULT 3.50,
    tipo_cambio_usd_pen DECIMAL(6,3) NOT NULL DEFAULT 3.750,
    tarifa_plan_basico DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    tarifa_plan_pro DECIMAL(10,2) NOT NULL DEFAULT 149.00,
    tarifa_plan_enterprise DECIMAL(10,2) NOT NULL DEFAULT 349.00,
    banner_aviso_global VARCHAR(500),
    modo_mantenimiento_informativo BOOLEAN NOT NULL DEFAULT FALSE,
    fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### Columna Adicional en Tabla Existente (`productos`)
```sql
ALTER TABLE productos ADD COLUMN motivo_moderacion VARCHAR(255) NULL;
```

---

## 3. Matriz de Mapeo: Los 20 KPIs → Tablas MySQL → Dashboards

| # | Indicador (KPI) | Dashboard Destino | Tablas y Columnas Fuente | Fórmula / Regla de Cálculo | ¿Tabla Lista? |
| :-: | :--- | :--- | :--- | :--- | :-: |
| **1** | **GMV Total y Mensual (S/)** | `P-ADM-01A` Ejecutivo | `ordenes (monto_total, estado, fecha_creacion)` | `SUM(monto_total)` donde `estado != 'CANCELADO'` agrupado por mes (`6 meses`) | ✅ Sí |
| **2** | **Crecimiento Mensual MoM (%)** | `P-ADM-01A` Ejecutivo | `ordenes (monto_total, fecha_creacion)` | `((GMV_mes_actual - GMV_mes_anterior) / GMV_mes_anterior) * 100` | ✅ Sí |
| **3** | **Cantidad de Compras (Totales / Pagadas)** | `P-ADM-01A` Ejecutivo | `ordenes (id, estado)` | `COUNT(*)` total y `COUNT(*) WHERE estado = 'PAGADO'` | ✅ Sí |
| **4** | **Ticket Promedio B2B (AOV)** | `P-ADM-01A` Ejecutivo | `ordenes (monto_total, estado)` | `GMV / COUNT(ordenes WHERE estado != 'CANCELADO')` | ✅ Sí |
| **5** | **Tasa de Recompra / Retención (%)** | `P-ADM-01A` Ejecutivo | `ordenes (comprador_id, estado)` | `(Compradores con ≥ 2 órdenes válidas / Total compradores con ≥ 1 orden) * 100` | ✅ Sí |
| **6** | **Proyección Ingresos Plataforma (S/)** | `P-ADM-01A` Ejecutivo | `ordenes` + `suscripciones_proveedor` | `(GMV * comision_pct) + SUM(precio_mensual WHERE estado='ACTIVA')` *(SaaS simulado)* | ✅ Sí |
| **7** | **Índice Multi-Proveedor (*Split Order*)** | `P-ADM-01B` Comercial | `ordenes` + `subordenes_factura (orden_id)` | `COUNT(subordenes) / COUNT(ordenes)` y `% órdenes con ≥ 2 subórdenes` | ✅ Sí |
| **8** | **Tasa de Éxito de Pago vs Cancelación (%)** | `P-ADM-01B` Comercial | `ordenes (estado)` | `% PAGADO` vs `% CANCELADO` sobre total de órdenes | ✅ Sí |
| **9** | **Preferencia de Métodos de Pago (%)** | `P-ADM-01B` Comercial | `ordenes (metodo_pago_simulado)` | Conteo y `%` por `TRANSFERENCIA_B2B`, `CREDITO_B2B`, `TARJETA_CORPORATIVA` | ✅ Sí |
| **10** | **Volumen Tributario e IGV Recaudado** | `P-ADM-01B` Comercial | `ordenes (monto_igv)` + `subordenes_factura` | `COUNT(subordenes válidas)` + `SUM(monto_igv)` | ✅ Sí |
| **11** | **Tiempo Promedio de Despacho (h)** | `P-ADM-01C` Logística | `subordenes_factura (fecha_creacion, fecha_actualizacion, estado)` | `AVG(horas)` en subórdenes `DESPACHADO`/`ENTREGADO` + serie 6 meses | ✅ Sí |
| **12** | **Tasa de Entrega Exitosa (%)** | `P-ADM-01C` Logística | `subordenes_factura (estado)` | `(COUNT(ENTREGADO) / COUNT(estado != 'CANCELADO')) * 100` | ✅ Sí |
| **13** | **Cumplimiento SLA `< 24h` (%)** | `P-ADM-01C` Logística | `subordenes_factura (fecha_creacion, fecha_actualizacion)` | `(Subórdenes despachadas en ≤ 24h / Total despachadas) * 100` | ✅ Sí |
| **14** | **Alertas de Cuello de Botella (`>24h / >48h`)** | `P-ADM-01C` Logística | `subordenes_factura (estado, fecha_creacion)` | Subórdenes en `PENDIENTE_DESPACHO` o `EN_PREPARACION` con antigüedad `> 24h` | ✅ Sí |
| **15** | **Ranking Logístico por Proveedor** | `P-ADM-01C` Logística | `subordenes_factura` + `perfiles_proveedor` | Por proveedor: velocidad promedio (h), % entregadas y pendientes actuales | ✅ Sí |
| **16** | **Concentración de Ventas (Top 1 / Top 3 %)** | `P-ADM-01B` Comercial | `subordenes_factura (proveedor_id, total)` | `(GMV_Top1 / GMV_Total) * 100` y `(GMV_Top3 / GMV_Total) * 100` | ✅ Sí |
| **17** | **Tasa de Activación de Proveedores (%)** | `P-ADM-01B` Comercial | `perfiles_proveedor` + `subordenes_factura` | `(Proveedores con ≥ 1 venta / Total proveedores verificados) * 100` | ✅ Sí |
| **18** | **Rotación de Catálogo y Categorías Líderes** | `P-ADM-01B` Comercial | `productos` + `orden_items` + `categorias` | `(Productos distintos vendidos / Productos activos) * 100` + Top categorías | ✅ Sí |
| **19** | **Calidad / Tasa de Moderación Catálogo (%)** | `P-ADM-01B` Comercial | `productos (estado, fecha_eliminacion)` | `(COUNT(OCULTO_POR_ADMIN) / Total productos no eliminados) * 100` | ✅ Sí |
| **20** | **Tasa de Aprobación de Proveedores (%)** | `P-ADM-01B` Comercial | `solicitudes_proveedor (estado, fecha_solicitud, fecha_revision)` | `(APROBADAS / (APROBADAS + RECHAZADAS)) * 100` + tiempo medio de revisión (h) | 🆕 Crear tabla |
