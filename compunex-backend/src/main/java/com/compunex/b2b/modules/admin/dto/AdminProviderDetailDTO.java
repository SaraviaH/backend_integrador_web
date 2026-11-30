package com.compunex.b2b.modules.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class AdminProviderDetailDTO {
    private Long proveedorId;
    private String razonSocial;
    private String nombreComercial;
    private String ruc;
    private String ciudad;
    private String direccion;
    private String telefonoContacto;
    private BigDecimal calificacion;
    private boolean verificado;
    private boolean destacado;
    private SuscripcionActualDTO suscripcionActual;
    private MetricasProveedorDTO metricas;
    private List<ProductoRecienteDTO> productosRecientes;

    @Data
    @Builder
    public static class SuscripcionActualDTO {
        private String plan;
        private String estado;
        private BigDecimal precioMensual;
        private boolean incluyeFacturacionSunat;
        private boolean incluyeGuiaRemision;
    }

    @Data
    @Builder
    public static class MetricasProveedorDTO {
        private BigDecimal gmvAcumulado;
        private long subordenesTotales;
        private long subordenesEntregadas;
        private double tiempoPromedioDespachoHoras;
        private long totalProductosActivos;
    }

    @Data
    @Builder
    public static class ProductoRecienteDTO {
        private Long id;
        private String titulo;
        private String categoriaNombre;
        private BigDecimal precioUnitarioRef;
        private String moneda;
        private String estado;
    }
}
