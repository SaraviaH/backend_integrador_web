# Contratos JSON Oficiales — Módulo Administrador (`15 Pantallas / 27 Endpoints`)

> **Versión del Contrato:** `1.4.0-admin` (Fase 02 — Diseño congelado con 3 Dashboards y 20 KPIs antes de implementar en `edisonDev`)  
> **Base URL:** `/api/v1/admin`  
> **Autenticación:** `Authorization: Bearer <JWT>` con `rol = ADMIN`.  
> **Nota (`P-ADM-03`):** El apartado de Suscripciones SaaS SUNAT es **estrictamente simulado** (no se implementa integración real con SUNAT ni pasarela bancaria recurrente).

---

## 1. Dashboards de Viabilidad y Eficacia (`P-ADM-01A`, `P-ADM-01B`, `P-ADM-01C`)

### `GET /api/v1/admin/dashboard` *(Vigente + `tasaRecompraPorcentaje` — `P-ADM-01A`)*
Incluye todos los campos vigentes más:
```json
{
  "compradoresUnicos": 3,
  "compradoresRecurrentes": 3,
  "tasaRecompraPorcentaje": 100.0
}
```

### `GET /api/v1/admin/dashboard/commercial` *(🆕 Nuevo — `P-ADM-01B`)*
```json
{
  "indiceSubordenesPorOrden": 1.25,
  "ordenesMultiProveedorCount": 8,
  "ordenesMultiProveedorPorcentaje": 34.8,
  "tasaExitoPagoPorcentaje": 88.0,
  "tasaCancelacionPorcentaje": 8.0,
  "comprobantesEmitidosTotal": 28,
  "igvTotalRecaudado": 9223.70,
  "concentracionTop1Porcentaje": 99.6,
  "concentracionTop3Porcentaje": 100.0,
  "alertaConcentracionAlta": true,
  "tasaActivacionProveedoresPorcentaje": 66.7,
  "rotacionCatalogoPorcentaje": 18.6,
  "tasaModeracionOcultosPorcentaje": 0.0,
  "tasaAprobacionProveedoresPorcentaje": 80.0,
  "tiempoPromedioAprobacionHoras": 14.5,
  "distribucionMetodosPago": [
    { "metodo": "TRANSFERENCIA_B2B", "ordenes": 11, "porcentaje": 44.0, "montoTotal": 26450.00 }
  ],
  "ventasPorCategoria": [
    { "categoria": "Tarjetas Gráficas (GPU)", "unidadesVendidas": 19, "ordenesCount": 5, "montoTotal": 13275.00, "porcentajeParticipacion": 26.6 }
  ]
}
```

### `GET /api/v1/admin/dashboard/logistics` *(🆕 Nuevo — `P-ADM-01C`)*
```json
{
  "tiempoPromedioDespachoHoras": 27.8,
  "tasaEntregaExitosaPorcentaje": 71.4,
  "cumplimientoSla24hPorcentaje": 58.3,
  "subordenesRetrasadas24h": 4,
  "subordenesRetrasadas48h": 1,
  "embudoEstados": {
    "PENDIENTE_DESPACHO": 5,
    "EN_PREPARACION": 1,
    "DESPACHADO": 2,
    "ENTREGADO": 20,
    "CANCELADO": 2
  },
  "evolucionDespachoMensual": [
    { "periodo": "2026-06", "etiqueta": "Jun 26", "horasPromedio": 32.5, "sla24hPorcentaje": 20.0 }
  ],
  "rankingLogisticoProveedores": [
    {
      "proveedorId": 1,
      "razonSocial": "TechNova Mayorista S.A.C.",
      "subordenesTotales": 23,
      "subordenesEntregadas": 18,
      "tasaEntregaPorcentaje": 78.3,
      "horasDespachoPromedio": 24.5,
      "pendientesActuales": 3
    }
  ],
  "alertasCuelloBotella": [
    {
      "subordenId": 14,
      "ordenId": 7,
      "codigoOrden": "PED-2026-000007",
      "proveedorNombre": "AndroCorp Distribuidora S.A.C.",
      "estado": "PENDIENTE_DESPACHO",
      "horasTranscurridas": 36.2
    }
  ]
}
```

---

## 1B. Payload Base Completo de `GET /api/v1/admin/dashboard` *(Referencia Vigente)*
```json
{
  "gmvTotal": 60466.40,
  "igvTotalRecaudado": 9223.70,
  "ticketPromedio": 2628.97,
  "totalOrdenes": 25,
  "ordenesPagadas": 22,
  "ordenesProcesando": 1,
  "ordenesCanceladas": 2,
  "totalSubordenes": 30,
  "tasaEntregaPorcentaje": 66.7,
  "tiempoPromedioDespachoHoras": 27.8,
  "crecimientoMensualPorcentaje": -60.9,
  "comisionPlataformaEstimada": 2116.32,
  "ingresosTotalesPlataforma": 2963.32,
  "subordenesPorEstado": { "PENDIENTE_DESPACHO": 5, "EN_PREPARACION": 1, "DESPACHADO": 2, "ENTREGADO": 20, "CANCELADO": 2 },
  "ordenesPorMetodoPago": { "TRANSFERENCIA_B2B": 11, "CREDITO_B2B": 7, "TARJETA_CORPORATIVA": 7 },
  "topProveedores": [{ "proveedorId": 1, "razonSocial": "TechNova Mayorista S.A.C.", "ruc": "20608945612", "ventasCount": 23, "montoTotal": 58953.64 }],
  "ventasMensuales": [{ "periodo": "2026-10", "etiqueta": "Oct 26", "gmv": 20830.25, "igv": 3177.50, "ordenesCount": 4, "ticketPromedio": 5207.56, "horasDespachoPromedio": 18.5 }],
  "ventasPorCategoria": [{ "categoria": "Tarjetas Gráficas (GPU)", "unidadesVendidas": 19, "ordenesCount": 5, "montoTotal": 13275.00, "porcentajeParticipacion": 26.6 }],
  "totalUsuarios": 7,
  "totalClientes": 3,
  "totalProveedores": 3,
  "proveedoresVerificados": 3,
  "totalProductos": 102,
  "productosActivos": 102,
  "productosOcultosAdmin": 0,
  "productosDeshabilitados": 0,
  "mrrSuscripciones": 847.00,
  "suscripcionesActivas": 3,
  "proveedoresConFacturacion": 3
}
```

---

## 2. Proveedores y Ficha Corporativa (`P-ADM-05` y `P-ADM-09`)

### `GET /api/v1/admin/providers` *(Vigente)*
Retorna `AdminProveedorItemDTO[]`.

### `PATCH /api/v1/admin/providers/{id}/verify` *(🔧 Modificación `ADM-BUG-02`)*
**Request:** `{ "verificado": true, "destacado": true }`  
**Response `200 OK` (con `totalProductos` real):**
```json
{
  "proveedorId": 1,
  "razonSocial": "TechNova Mayorista S.A.C.",
  "nombreComercial": "TechNova Hardware B2B",
  "ruc": "20608945612",
  "ciudad": "Lima",
  "verificado": true,
  "destacado": true,
  "totalProductos": 52,
  "fechaCreacion": "2026-11-16T20:12:18.350464Z"
}
```

### `GET /api/v1/admin/providers/{id}` *(🆕 Nuevo — `P-ADM-09`)*
**Response `200 OK`:**
```json
{
  "proveedorId": 1,
  "razonSocial": "TechNova Mayorista S.A.C.",
  "nombreComercial": "TechNova Hardware B2B",
  "ruc": "20608945612",
  "ciudad": "Lima",
  "direccion": "Av. Los Conquistadores 1234, San Isidro",
  "telefonoContacto": "+51 987 654 321",
  "calificacion": 4.85,
  "verificado": true,
  "destacado": true,
  "suscripcionActual": {
    "plan": "PRO_FACTURACION",
    "estado": "ACTIVA",
    "precioMensual": 149.00,
    "incluyeFacturacionSunat": true,
    "incluyeGuiaRemision": false
  },
  "metricas": {
    "gmvAcumulado": 58953.64,
    "subordenesTotales": 23,
    "subordenesEntregadas": 18,
    "tiempoPromedioDespachoHoras": 24.5,
    "totalProductosActivos": 52
  },
  "productosRecientes": [
    {
      "id": 102,
      "titulo": "Servidor Dell PowerEdge R450 Xeon Silver 4310 32GB",
      "categoriaNombre": "Procesadores",
      "precioUnitarioRef": 500.00,
      "moneda": "PEN",
      "estado": "ACTIVO"
    }
  ]
}
```

---

## 3. Usuarios (`P-ADM-06`)

### `GET /api/v1/admin/users` *(Vigente)*
Retorna `AdminUsuarioItemDTO[]`.

### `PATCH /api/v1/admin/users/{id}/status` *(🔧 Alineación `ADM-BUG-01`)*
**Request:**
```json
{
  "estado": "BLOQUEADO",
  "motivo": "RUC observado por administración"
}
```
* **Enum válido (`EstadoUsuario`):** `"ACTIVO"` | `"INACTIVO"` | `"BLOQUEADO"`.
* **Regla:** Bloquear cuenta con `rol == "ADMIN"` responde `400 Bad Request`.

---

## 4. Suscripciones SaaS SUNAT (`P-ADM-03`)

### `GET /api/v1/admin/subscriptions` *(Vigente)*
Retorna `SuscripcionItemDTO[]`.

### `POST /api/v1/admin/subscriptions` *(🔧 Modificación `ADM-BUG-03`)*
**Request:**
```json
{
  "proveedorId": 1,
  "plan": "PRO_FACTURACION",
  "estado": "ACTIVA"
}
```
* **Matriz de capacidades:**
  - `BASICO_CATALOGO`: `precioMensual: 0.00`, `incluyeFacturacionSunat: false`, `incluyeGuiaRemision: false`
  - `PRO_FACTURACION`: `precioMensual: 149.00`, `incluyeFacturacionSunat: true`, `incluyeGuiaRemision: false`
  - `ENTERPRISE_SUNAT`: `precioMensual: 349.00`, `incluyeFacturacionSunat: true`, `incluyeGuiaRemision: true`

---

## 5. Moderación de Productos (`P-ADM-04`)

### `GET /api/v1/admin/products?search=&categoriaId=&estado=&page=0&size=12` *(🔧 Mejora `ADM-GAP-01`)*
**Response `200 OK`:** incluye `proveedorRazonSocial` en cada elemento de `contenido`.

### `PATCH /api/v1/admin/products/{id}/status` *(🔧 Mejora `ADM-GAP-01`)*
**Request:**
```json
{
  "estado": "OCULTO_POR_ADMIN",
  "motivo": "Publicación duplicada o precio fuera de rango"
}
```
* **Enum válido (`EstadoProducto`):** `"ACTIVO"` | `"OCULTO_POR_ADMIN"` | `"DESHABILITADO_POR_PROVEEDOR"`.

---

## 6. Órdenes Globales y Detalle Split Order (`P-ADM-07` y `P-ADM-08`)

### `GET /api/v1/admin/orders` *(Vigente)*
Retorna `AdminOrdenItemDTO[]`.

### `GET /api/v1/admin/orders/{ordenId}` *(🆕 Nuevo — `P-ADM-08`)*
**Response `200 OK`:**
```json
{
  "ordenId": 7,
  "codigoOrden": "PED-2026-000007",
  "compradorNombre": "Comercial Tech MYPE S.A.C.",
  "compradorRuc": "10768998799",
  "direccionFiscal": "Av. República de Panamá 3420, San Isidro",
  "metodoPago": "TRANSFERENCIA_B2B",
  "codigoAutorizacionPago": "PAY-F6F99511",
  "estado": "PAGADO",
  "montoSubtotal": 255.00,
  "montoIgv": 45.90,
  "montoTotal": 300.90,
  "fechaCreacion": "2026-11-16T21:46:38Z",
  "subordenes": [
    {
      "subordenId": 11,
      "numeroComprobante": "F001-00000011",
      "tipoComprobante": "FACTURA",
      "proveedorNombre": "TechNova Mayorista S.A.C.",
      "estado": "ENTREGADO",
      "subtotal": 208.50,
      "igv": 37.53,
      "total": 246.03,
      "items": [
        {
          "productoId": 1,
          "productoTitulo": "Memoria RAM Kingston Fury Beast 16GB DDR5",
          "cantidad": 2,
          "precioUnitario": 104.25,
          "subtotal": 208.50
        }
      ]
    }
  ]
}
```

---

## 7. Gestión de Categorías y Subcategorías (`P-ADM-10`) *(🆕 Nuevos)*

### `POST /api/v1/admin/categories`
**Request:**
```json
{
  "id": "networking",
  "nombre": "Redes y Switches",
  "icono": "Wifi",
  "descripcion": "Switches administrables, routers empresariales y puntos de acceso Wi-Fi 6/7",
  "subcategorias": ["Switches PoE", "Routers Corporativos", "Access Points"]
}
```
**Response `201 Created`:** objeto `CategoriaResponseDTO` creado.

### `PUT /api/v1/admin/categories/{id}`
**Request:** mismo payload sin cambiar `id`. **Response `200 OK`:** categoría actualizada.

### `PATCH /api/v1/admin/categories/{id}/status`
**Request:** `{ "estado": "ACTIVA" }` (`"ACTIVA"` | `"INACTIVA"`).  
**Regla:** Si se intenta desactivar con productos activos sin confirmación o se intenta borrar físicamente, responde `409 Conflict`.

---

## 8. Bitácora de Auditoría (`P-ADM-11`) *(🆕 Nuevos)*

### `GET /api/v1/admin/audit-logs?accion=&usuario=&resultado=&page=0&size=20`
**Response `200 OK`:**
```json
{
  "contenido": [
    {
      "id": 45,
      "timestamp": "2026-11-30T16:45:10Z",
      "ip": "127.0.0.1",
      "usuario": "admin@compunex.com",
      "accion": "ADMIN_PRODUCT_MODERATION",
      "metodo": "AdminProductoServiceImpl.cambiarEstadoPublicacionAdmin(..)",
      "resultado": "OK",
      "duracionMs": 14
    }
  ],
  "pagina": 0,
  "tamano": 20,
  "totalElementos": 45,
  "totalPaginas": 3,
  "esUltima": false
}
```

### `GET /api/v1/admin/reports/audit.csv`
Retorna `text/csv; charset=UTF-8` (`compunex-auditoria-sistema.csv`).

---

## 9. Configuración Comercial de Plataforma (`P-ADM-12`) *(🆕 Nuevos)*

### `GET /api/v1/admin/settings` y `PUT /api/v1/admin/settings`
**Payload JSON (Request/Response `200 OK`):**
```json
{
  "igvPorcentaje": 18.0,
  "comisionMarketplacePorcentaje": 3.5,
  "tipoCambioUsdPen": 3.75,
  "tarifaPlanBasico": 0.00,
  "tarifaPlanPro": 149.00,
  "tarifaPlanEnterprise": 349.00,
  "bannerAvisoGlobal": "",
  "modoMantenimientoInformativo": false,
  "fechaActualizacion": "2026-11-30T17:00:00Z"
}
```

---

## 10. Aprobación de Solicitudes de Nuevos Proveedores (`P-ADM-13`) *(🆕 Nuevos)*

### `GET /api/v1/admin/provider-applications?estado=PENDIENTE&search=`
**Response `200 OK`:**
```json
[
  {
    "solicitudId": 12,
    "usuarioId": 9,
    "razonSocial": "Importadora Andina Tech S.A.C.",
    "nombreComercial": "Andina Hardware Mayorista",
    "ruc": "20611223344",
    "correoContacto": "ventas@andinahardware.pe",
    "telefonoContacto": "+51 991 223 344",
    "ciudad": "Arequipa",
    "direccion": "Av. Ejército 710, Yanahuara",
    "anosMercado": "5 años",
    "estado": "PENDIENTE",
    "motivoRechazo": null,
    "fechaSolicitud": "2026-11-30T15:10:00Z",
    "fechaRevision": null
  }
]
```

### `PATCH /api/v1/admin/provider-applications/{id}/approve`
**Request:** `{ "observacion": "RUC validado y documentación conforme" }` *(opcional)*  
**Response `200 OK`:**
```json
{
  "solicitudId": 12,
  "estado": "APROBADA",
  "proveedorIdCreado": 4,
  "mensaje": "Solicitud aprobada; perfil de proveedor habilitado.",
  "fechaRevision": "2026-11-30T17:15:00Z"
}
```
* **Regla:** Si el `ruc` ya existe en otro proveedor verificado, responde `409 Conflict`.

### `PATCH /api/v1/admin/provider-applications/{id}/reject`
**Request (`motivo` obligatorio):**
```json
{
  "motivo": "El RUC declarado no corresponde al rubro de hardware o figura inactivo"
}
```
**Response `200 OK`:**
```json
{
  "solicitudId": 12,
  "estado": "RECHAZADA",
  "motivoRechazo": "El RUC declarado no corresponde al rubro de hardware o figura inactivo",
  "fechaRevision": "2026-11-30T17:16:00Z"
}
```

---

## 11. Reportes CSV Vigentes (`P-ADM-02`)

* `GET /api/v1/admin/reports/executive.csv` → `compunex-reporte-ejecutivo.csv`
* `GET /api/v1/admin/reports/orders.csv` → `compunex-ordenes-b2b.csv`
* `GET /api/v1/admin/reports/subscriptions.csv` → `compunex-suscripciones-saas.csv`

---

## 12. Catálogo de Errores HTTP

| Código | Causa |
| :---: | :--- |
| `400 Bad Request` | Validación `@Valid`, enum inválido (`SUSPENDIDO`) o intento de bloquear un `ADMIN`. |
| `401 Unauthorized` | Token JWT ausente o expirado. |
| `403 Forbidden` | Usuario con rol `CLIENTE` o `PROVEEDOR`. |
| `404 Not Found` | ID de recurso inexistente. |
| `409 Conflict` | Operación bloqueada por integridad referencial (ej. categoría duplicada o con productos activos). |
