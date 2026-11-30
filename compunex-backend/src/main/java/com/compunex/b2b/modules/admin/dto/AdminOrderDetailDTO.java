package com.compunex.b2b.modules.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Data
@Builder
public class AdminOrderDetailDTO {
    private Long ordenId;
    private String codigoOrden;
    private String compradorNombre;
    private String compradorRuc;
    private String direccionFiscal;
    private String metodoPago;
    private String codigoAutorizacionPago;
    private String estado;
    private BigDecimal montoSubtotal;
    private BigDecimal montoIgv;
    private BigDecimal montoTotal;
    private Instant fechaCreacion;
    private List<SubordenDetalleDTO> subordenes;

    @Data
    @Builder
    public static class SubordenDetalleDTO {
        private Long subordenId;
        private String numeroComprobante;
        private String tipoComprobante;
        private String proveedorNombre;
        private String estado;
        private BigDecimal subtotal;
        private BigDecimal igv;
        private BigDecimal total;
        private List<ItemDetalleDTO> items;
    }

    @Data
    @Builder
    public static class ItemDetalleDTO {
        private Long productoId;
        private String productoTitulo;
        private Integer cantidad;
        private BigDecimal precioUnitario;
        private BigDecimal subtotal;
    }
}
