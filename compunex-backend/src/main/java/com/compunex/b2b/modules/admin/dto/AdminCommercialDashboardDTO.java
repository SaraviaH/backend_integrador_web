package com.compunex.b2b.modules.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class AdminCommercialDashboardDTO {
    private double indiceSubordenesPorOrden;
    private long ordenesMultiProveedorCount;
    private double ordenesMultiProveedorPorcentaje;
    private double tasaExitoPagoPorcentaje;
    private double tasaCancelacionPorcentaje;
    private long comprobantesEmitidosTotal;
    private BigDecimal igvTotalRecaudado;
    private double concentracionTop1Porcentaje;
    private double concentracionTop3Porcentaje;
    private boolean alertaConcentracionAlta;
    private double tasaActivacionProveedoresPorcentaje;
    private double rotacionCatalogoPorcentaje;
    private double tasaModeracionOcultosPorcentaje;
    private double tasaAprobacionProveedoresPorcentaje;
    private double tiempoPromedioAprobacionHoras;
    private List<MetodoPagoMetricDTO> distribucionMetodosPago;
    private List<AdminDashboardDTO.CategoriaMetricDTO> ventasPorCategoria;

    @Data
    @Builder
    public static class MetodoPagoMetricDTO {
        private String metodo;
        private long ordenes;
        private double porcentaje;
        private BigDecimal montoTotal;
    }
}
