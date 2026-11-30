# Contratos JSON Oficiales — Módulo Administrador (`ROLE_ADMIN`)

> **Versión del Contrato:** `1.1.0-admin` (Fase 02 — Congelación antes de correcciones en `edisonDev`)  
> **Base URL:** `/api/v1/admin`  
> **Seguridad:** Todas las operaciones requieren `Authorization: Bearer <JWT>` con `rol = ADMIN`.

---

## 1. Dashboard Ejecutivo y Analítica

### `GET /api/v1/admin/dashboard` *(Vigente)*

**Response `200 OK`:**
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
  "subordenesPorEstado": {
    "PENDIENTE_DESPACHO": 5,
    "EN_PREPARACION": 1,
    "DESPACHADO": 2,
    "ENTREGADO": 20,
    "CANCELADO": 2
  },
  "ordenesPorMetodoPago": {
    "TRANSFERENCIA_B2B": 11,
    "CREDITO_B2B": 7,
    "TARJETA_CORPORATIVA": 7
  },
  "topProveedores": [
    {
      "proveedorId": 1,
      "razonSocial": "TechNova Mayorista S.A.C.",
      "ruc": "20608945612",
      "ventasCount": 23,
      "montoTotal": 58953.64
    }
  ],
  "ventasMensuales": [
    {
      "periodo": "2026-10",
      "etiqueta": "Oct 26",
      "gmv": 20830.25,
      "igv": 3177.50,
      "ordenesCount": 4,
      "ticketPromedio": 5207.56,
      "horasDespachoPromedio": 18.5
    }
  ],
  "ventasPorCategoria": [
    {
      "categoria": "Tarjetas Gráficas (GPU)",
      "unidadesVendidas": 19,
      "ordenesCount": 5,
      "montoTotal": 13275.00,
      "porcentajeParticipacion": 26.6
    }
  ],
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

## 2. Gestión de Proveedores

### `GET /api/v1/admin/providers` *(Vigente)*
Retorna `AdminProveedorItemDTO[]`.

### `PATCH /api/v1/admin/providers/{id}/verify` *(🔧 Modificación `ADM-BUG-02`)*

**Request Body:**
```json
{
  "verificado": true,
  "destacado": false
}
```

**Response `200 OK` (contrato corregido — `totalProductos` calculado real, nunca `0` fijo):**
```json
{
  "proveedorId": 1,
  "razonSocial": "TechNova Mayorista S.A.C.",
  "nombreComercial": "TechNova Hardware B2B",
  "ruc": "20608945612",
  "ciudad": "Lima",
  "verificado": true,
  "destacado": false,
  "totalProductos": 52,
  "fechaCreacion": "2026-11-16T20:12:18.350464Z"
}
```

---

## 3. Gestión de Usuarios

### `GET /api/v1/admin/users` *(Vigente)*
Retorna `AdminUsuarioItemDTO[]`.

### `PATCH /api/v1/admin/users/{id}/status` *(🔧 Alineación `ADM-BUG-01`)*

**Request Body:**
```json
{
  "estado": "BLOQUEADO",
  "motivo": "RUC no validado ante SUNAT"
}
```
* **Valores válidos para `estado` (`EstadoUsuario`):** `"ACTIVO"` | `"INACTIVO"` | `"BLOQUEADO"`.
* **Invariante de seguridad:** Si el usuario objetivo tiene `rol == "ADMIN"`, retorna `400 Bad Request` (`"No se puede bloquear una cuenta de administrador."`).

**Response `200 OK`:**
```json
{
  "id": 4,
  "nombre": "Comercial Tech MYPE S.A.C.",
  "correo": "compras@comercialtech.pe",
  "rol": "CLIENTE",
  "estado": "BLOQUEADO",
  "fechaRegistro": "2026-11-16T15:12:37Z",
  "ultimoAcceso": null
}
```

---

## 4. Suscripciones SaaS de Facturación SUNAT

### `GET /api/v1/admin/subscriptions` *(Vigente)*
Retorna `SuscripcionItemDTO[]` (1 registro único por proveedor).

### `POST /api/v1/admin/subscriptions` *(🔧 Modificación `ADM-BUG-03`)*

**Request Body:**
```json
{
  "proveedorId": 1,
  "plan": "PRO_FACTURACION",
  "estado": "ACTIVA"
}
```
* **Planes y capacidades acordadas:**
  - `BASICO_CATALOGO` → `precioMensual: 0.00`, `incluyeFacturacionSunat: false`, `incluyeGuiaRemision: false`
  - `PRO_FACTURACION` → `precioMensual: 149.00`, `incluyeFacturacionSunat: true`, `incluyeGuiaRemision: false`
  - `ENTERPRISE_SUNAT` → `precioMensual: 349.00`, `incluyeFacturacionSunat: true`, `incluyeGuiaRemision: true`
* **Estados válidos:** `"ACTIVA"` | `"PRUEBA"` | `"VENCIDA"` | `"CANCELADA"`.

**Response `200 OK`:**
```json
{
  "id": 1,
  "proveedorId": 1,
  "proveedorRazonSocial": "TechNova Mayorista S.A.C.",
  "proveedorRuc": "20608945612",
  "plan": "PRO_FACTURACION",
  "precioMensual": 149.00,
  "moneda": "PEN",
  "estado": "ACTIVA",
  "incluyeFacturacionSunat": true,
  "incluyeGuiaRemision": false,
  "fechaInicio": "2026-11-30T16:40:00Z",
  "fechaVencimiento": "2026-12-30T16:40:00Z"
}
```

---

## 5. Moderación Global de Productos

### `GET /api/v1/admin/products?search=&page=0&size=12` *(🔧 Mejora `ADM-GAP-01`)*

**Response `200 OK` (`ProductoPaginadoResponseDTO`):**
```json
{
  "contenido": [
    {
      "id": 102,
      "titulo": "Servidor Dell PowerEdge R450 Xeon Silver 4310 32GB",
      "categoriaNombre": "Procesadores",
      "modeloComercial": "DISTRIBUIDOR_OFICIAL",
      "tipoFormato": "Unidad Corporativa",
      "unidadesPorPaquete": "1 unidad",
      "precioUnitarioRef": 500.00,
      "precioTotalRef": 500.00,
      "moneda": "PEN",
      "estado": "ACTIVO",
      "proveedorRazonSocial": "TechNova Mayorista S.A.C."
    }
  ],
  "pagina": 0,
  "tamano": 12,
  "totalElementos": 102,
  "totalPaginas": 9,
  "esUltima": false
}
```

### `PATCH /api/v1/admin/products/{id}/status` *(🔧 Mejora `ADM-GAP-01`)*

**Request Body:**
```json
{
  "estado": "OCULTO_POR_ADMIN",
  "motivo": "Precio referencial inconsistente con catálogo mayorista"
}
```
* **Valores válidos para `estado` (`EstadoProducto`):** `"ACTIVO"` | `"OCULTO_POR_ADMIN"` | `"DESHABILITADO_POR_PROVEEDOR"`.
* `motivo` es opcional (`String`, máx. 255 caracteres).

**Response `200 OK`:**
```json
{
  "id": 102,
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "estadoAnterior": "ACTIVO",
  "nuevoEstado": "OCULTO_POR_ADMIN",
  "mensaje": "El producto ha sido ocultado por un administrador",
  "fechaActualizacion": "2026-11-30T16:45:00Z"
}
```

---

## 6. Órdenes Globales y Detalle de Auditoría

### `GET /api/v1/admin/orders` *(Vigente)*
Retorna `AdminOrdenItemDTO[]`.

### `GET /api/v1/admin/orders/{ordenId}` *(🆕 Propuesto `ADM-GAP-03`)*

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
      "proveedorNombre": "TechNova Mayorista S.A.C.",
      "estado": "ENTREGADO",
      "total": 246.03,
      "items": [
        {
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

## 7. Exportación de Reportes CSV *(Vigentes)*

| Endpoint | Content-Type | Archivo Descargado |
| :--- | :--- | :--- |
| `GET /api/v1/admin/reports/executive.csv` | `text/csv; charset=UTF-8` | `compunex-reporte-ejecutivo.csv` |
| `GET /api/v1/admin/reports/orders.csv` | `text/csv; charset=UTF-8` | `compunex-ordenes-b2b.csv` |
| `GET /api/v1/admin/reports/subscriptions.csv` | `text/csv; charset=UTF-8` | `compunex-suscripciones-saas.csv` |

---

## 8. Matriz de Errores Estándar

| Código HTTP | Escenario | Ejemplo de Respuesta |
| :---: | :--- | :--- |
| `400` | Estado inválido o intento de bloquear un `ADMIN` | `{ "status": 400, "message": "No se puede bloquear una cuenta de administrador." }` |
| `401` | Sin cabecera `Authorization: Bearer ...` o JWT expirado | `{ "status": 401, "message": "No autenticado" }` |
| `403` | Usuario autenticado con `ROLE_CLIENTE` o `ROLE_PROVEEDOR` | `{ "status": 403, "message": "Acceso denegado" }` |
| `404` | ID inexistente (`proveedor`, `usuario`, `orden`, `producto`) | `{ "status": 404, "message": "Proveedor no encontrado: 999" }` |
