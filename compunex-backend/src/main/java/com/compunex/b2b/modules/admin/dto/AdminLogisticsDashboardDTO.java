package com.compunex.b2b.modules.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
@Builder
public class AdminLogisticsDashboardDTO {
    private double tiempoPromedioDespachoHoras;
    private double tasaEntregaExitosaPorcentaje;
    private double cumplimientoSla24hPorcentaje;
    private long subordenesRetrasadas24h;
    private long subordenesRetrasadas48h;
    private Map<String, Long> embudoEstados;
    private List<EvolucionDespachoDTO> evolucionDespachoMensual;
    private List<RankingLogisticoProveedorDTO> rankingLogisticoProveedores;
    private List<AlertaCuelloBotellaDTO> alertasCuelloBotella;

    @Data
    @Builder
    public static class EvolucionDespachoDTO {
        private String periodo;
        private String etiqueta;
        private double horasPromedio;
        private double sla24hPorcentaje;
    }

    @Data
    @Builder
    public static class RankingLogisticoProveedorDTO {
        private Long proveedorId;
        private String razonSocial;
        private long subordenesTotales;
        private long subordenesEntregadas;
        private double tasaEntregaPorcentaje;
        private double horasDespachoPromedio;
        private long pendientesActuales;
    }

    @Data
    @Builder
    public static class AlertaCuelloBotellaDTO {
        private Long subordenId;
        private Long ordenId;
        private String codigoOrden;
        private String proveedorNombre;
        private String estado;
        private double horasTranscurridas;
    }
}
