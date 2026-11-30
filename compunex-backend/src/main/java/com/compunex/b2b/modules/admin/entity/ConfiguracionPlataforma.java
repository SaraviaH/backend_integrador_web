package com.compunex.b2b.modules.admin.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "configuracion_plataforma")
@Getter
@Setter
@NoArgsConstructor
public class ConfiguracionPlataforma {

    @Id
    private Long id = 1L;

    @Column(name = "igv_porcentaje", nullable = false, precision = 5, scale = 2)
    private BigDecimal igvPorcentaje = new BigDecimal("18.00");

    @Column(name = "comision_marketplace_porcentaje", nullable = false, precision = 5, scale = 2)
    private BigDecimal comisionMarketplacePorcentaje = new BigDecimal("3.50");

    @Column(name = "tipo_cambio_usd_pen", nullable = false, precision = 6, scale = 3)
    private BigDecimal tipoCambioUsdPen = new BigDecimal("3.750");

    @Column(name = "tarifa_plan_basico", nullable = false, precision = 10, scale = 2)
    private BigDecimal tarifaPlanBasico = new BigDecimal("0.00");

    @Column(name = "tarifa_plan_pro", nullable = false, precision = 10, scale = 2)
    private BigDecimal tarifaPlanPro = new BigDecimal("149.00");

    @Column(name = "tarifa_plan_enterprise", nullable = false, precision = 10, scale = 2)
    private BigDecimal tarifaPlanEnterprise = new BigDecimal("349.00");

    @Column(name = "banner_aviso_global", length = 500)
    private String bannerAvisoGlobal = "";

    @Column(name = "modo_mantenimiento_informativo", nullable = false)
    private boolean modoMantenimientoInformativo = false;

    @Column(name = "fecha_actualizacion", nullable = false)
    private Instant fechaActualizacion = Instant.now();
}
