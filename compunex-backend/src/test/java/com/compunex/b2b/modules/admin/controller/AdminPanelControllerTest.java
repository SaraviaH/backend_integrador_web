package com.compunex.b2b.modules.admin.controller;

import com.compunex.b2b.config.SecurityConfig;
import com.compunex.b2b.modules.admin.dto.AdminDashboardDTO;
import com.compunex.b2b.modules.admin.service.AdminPanelService;
import com.compunex.b2b.security.JwtAuthenticationFilter;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.SecurityFilterAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(
        controllers = AdminPanelController.class,
        excludeAutoConfiguration = {SecurityAutoConfiguration.class, SecurityFilterAutoConfiguration.class},
        excludeFilters = @ComponentScan.Filter(type = FilterType.ASSIGNABLE_TYPE, classes = {SecurityConfig.class, JwtAuthenticationFilter.class})
)
@AutoConfigureMockMvc(addFilters = false)
class AdminPanelControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminPanelService adminPanelService;

    @Test
    @DisplayName("[Admin Panel] GET /api/v1/admin/dashboard retorna KPIs y series analíticas")
    void debeRetornarDashboardKpis() throws Exception {
        var dto = AdminDashboardDTO.builder()
                .gmvTotal(new BigDecimal("60466.40"))
                .igvTotalRecaudado(new BigDecimal("9223.70"))
                .ticketPromedio(new BigDecimal("2628.97"))
                .totalOrdenes(25)
                .ordenesPagadas(22)
                .mrrSuscripciones(new BigDecimal("847.00"))
                .ingresosTotalesPlataforma(new BigDecimal("2963.32"))
                .subordenesPorEstado(Map.of("ENTREGADO", 20L))
                .ordenesPorMetodoPago(Map.of("TRANSFERENCIA_B2B", 11L))
                .topProveedores(List.of())
                .ventasMensuales(List.of())
                .ventasPorCategoria(List.of())
                .build();

        when(adminPanelService.obtenerDashboard()).thenReturn(dto);

        mockMvc.perform(get("/api/v1/admin/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalOrdenes").value(25))
                .andExpect(jsonPath("$.ordenesPagadas").value(22))
                .andExpect(jsonPath("$.mrrSuscripciones").value(847.00));
    }

    @Test
    @DisplayName("[Admin Panel] PATCH /api/v1/admin/providers/{id}/verify actualiza verificación")
    void debeVerificarProveedor() throws Exception {
        var item = AdminDashboardDTO.AdminProveedorItemDTO.builder()
                .proveedorId(1L)
                .razonSocial("TechNova Mayorista S.A.C.")
                .ruc("20608945612")
                .verificado(true)
                .destacado(true)
                .build();

        when(adminPanelService.toggleVerificarProveedor(1L, true, true)).thenReturn(item);

        mockMvc.perform(patch("/api/v1/admin/providers/1/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"verificado\":true,\"destacado\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verificado").value(true))
                .andExpect(jsonPath("$.destacado").value(true));
    }

    @Test
    @DisplayName("[Admin Panel] POST /api/v1/admin/subscriptions asigna plan SaaS SUNAT")
    void debeGuardarSuscripcionSaas() throws Exception {
        var sub = AdminDashboardDTO.SuscripcionItemDTO.builder()
                .id(1L)
                .proveedorId(1L)
                .proveedorRazonSocial("TechNova Mayorista S.A.C.")
                .plan("ENTERPRISE_SUNAT")
                .precioMensual(new BigDecimal("349.00"))
                .estado("ACTIVA")
                .incluyeFacturacionSunat(true)
                .incluyeGuiaRemision(true)
                .fechaInicio(Instant.now())
                .build();

        when(adminPanelService.guardarSuscripcion(eq(1L), eq("ENTERPRISE_SUNAT"), eq("ACTIVA"))).thenReturn(sub);

        mockMvc.perform(post("/api/v1/admin/subscriptions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"proveedorId\":1,\"plan\":\"ENTERPRISE_SUNAT\",\"estado\":\"ACTIVA\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.plan").value("ENTERPRISE_SUNAT"))
                .andExpect(jsonPath("$.incluyeFacturacionSunat").value(true));
    }

    @Test
    @DisplayName("[Admin Panel] GET /api/v1/admin/reports/executive.csv descarga reporte CSV")
    void debeDescargarReporteEjecutivoCsv() throws Exception {
        byte[] csv = "\uFEFFINDICADOR,VALOR\nGMV Total,60466.40\n".getBytes(StandardCharsets.UTF_8);
        when(adminPanelService.generarCsvEjecutivo()).thenReturn(csv);

        mockMvc.perform(get("/api/v1/admin/reports/executive.csv"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", "attachment; filename=\"compunex-reporte-ejecutivo.csv\""))
                .andExpect(content().contentTypeCompatibleWith("text/csv"));
    }
}
