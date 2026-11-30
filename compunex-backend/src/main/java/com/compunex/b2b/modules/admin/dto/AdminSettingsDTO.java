package com.compunex.b2b.modules.admin.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminSettingsDTO {

    @NotNull(message = "El porcentaje de IGV es obligatorio")
    @DecimalMin(value = "0.00", message = "El IGV debe ser mayor o igual a 0%")
    @DecimalMax(value = "30.00", message = "El IGV no puede superar 30%")
    private BigDecimal igvPorcentaje;

    @NotNull(message = "La comisión del marketplace es obligatoria")
    @DecimalMin(value = "0.00", message = "La comisión debe ser mayor o igual a 0%")
    @DecimalMax(value = "20.00", message = "La comisión no puede superar 20%")
    private BigDecimal comisionMarketplacePorcentaje;

    @NotNull(message = "El tipo de cambio USD/PEN es obligatorio")
    @DecimalMin(value = "0.01", message = "El tipo de cambio debe ser mayor a 0")
    private BigDecimal tipoCambioUsdPen;

    @NotNull(message = "La tarifa del plan básico es obligatoria")
    @DecimalMin(value = "0.00", message = "La tarifa del plan básico debe ser >= 0")
    private BigDecimal tarifaPlanBasico;

    @NotNull(message = "La tarifa del plan pro es obligatoria")
    @DecimalMin(value = "0.00", message = "La tarifa del plan pro debe ser >= 0")
    private BigDecimal tarifaPlanPro;

    @NotNull(message = "La tarifa del plan enterprise es obligatoria")
    @DecimalMin(value = "0.00", message = "La tarifa del plan enterprise debe ser >= 0")
    private BigDecimal tarifaPlanEnterprise;

    @Size(max = 500, message = "El banner global no puede superar 500 caracteres")
    private String bannerAvisoGlobal;

    private boolean modoMantenimientoInformativo;

    private Instant fechaActualizacion;
}
