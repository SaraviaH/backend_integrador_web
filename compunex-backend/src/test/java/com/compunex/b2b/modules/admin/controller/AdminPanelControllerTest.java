package com.compunex.b2b.modules.admin.controller;

import com.compunex.b2b.modules.admin.dto.AdminSettingsDTO;
import com.compunex.b2b.modules.admin.entity.RegistroAuditoriaAdmin;
import com.compunex.b2b.modules.admin.entity.SolicitudProveedor;
import com.compunex.b2b.modules.admin.repository.RegistroAuditoriaAdminRepository;
import com.compunex.b2b.modules.admin.repository.SolicitudProveedorRepository;
import com.compunex.b2b.modules.auth.entity.EstadoUsuario;
import com.compunex.b2b.modules.auth.entity.RolUsuario;
import com.compunex.b2b.modules.auth.entity.Usuario;
import com.compunex.b2b.modules.auth.repository.UsuarioRepository;
import com.compunex.b2b.modules.catalogo.entity.Categoria;
import com.compunex.b2b.modules.catalogo.entity.EstadoProducto;
import com.compunex.b2b.modules.catalogo.entity.Producto;
import com.compunex.b2b.modules.catalogo.repository.CategoriaRepository;
import com.compunex.b2b.modules.catalogo.repository.ProductoRepository;
import com.compunex.b2b.modules.ordenes.entity.Orden;
import com.compunex.b2b.modules.ordenes.repository.OrdenRepository;
import com.compunex.b2b.modules.perfiles.entity.PerfilProveedor;
import com.compunex.b2b.modules.perfiles.repository.PerfilProveedorRepository;
import com.compunex.b2b.security.JwtTokenProvider;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AdminPanelControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private JwtTokenProvider jwtTokenProvider;
    @Autowired private UsuarioRepository usuarioRepository;
    @Autowired private PerfilProveedorRepository proveedorRepository;
    @Autowired private ProductoRepository productoRepository;
    @Autowired private CategoriaRepository categoriaRepository;
    @Autowired private OrdenRepository ordenRepository;
    @Autowired private SolicitudProveedorRepository solicitudRepository;
    @Autowired private RegistroAuditoriaAdminRepository auditRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private String adminToken;
    private String clientToken;

    @BeforeEach
    void setUp() {
        Usuario admin = usuarioRepository.findByCorreo("admin@compunex.com")
                .orElseGet(() -> usuarioRepository.save(new Usuario(
                        "Admin Test", "admin@compunex.com", passwordEncoder.encode("Admin123!"),
                        RolUsuario.ADMIN, EstadoUsuario.ACTIVO)));
        adminToken = jwtTokenProvider.generarTokenConRol(admin.getCorreo(), RolUsuario.ADMIN.name());

        Usuario cliente = usuarioRepository.findByCorreo("cliente.admin.test@compunex.com")
                .orElseGet(() -> usuarioRepository.save(new Usuario(
                        "Cliente Admin Test", "cliente.admin.test@compunex.com", passwordEncoder.encode("Client123!"),
                        RolUsuario.CLIENTE, EstadoUsuario.ACTIVO)));
        clientToken = jwtTokenProvider.generarTokenConRol(cliente.getCorreo(), RolUsuario.CLIENTE.name());
    }

    @Test
    void sprintB01_correccionesCriticasAdmin_validacionesYReglas() throws Exception {
        PerfilProveedor prov = proveedorRepository.findAll().stream().findFirst().orElseThrow();
        long expectedProds = productoRepository.countByProveedorIdAndFechaEliminacionIsNull(prov.getId());

        mockMvc.perform(patch("/api/v1/admin/providers/" + prov.getId() + "/verify")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("verificado", true, "destacado", true))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProductos").value(expectedProds))
                .andExpect(jsonPath("$.verificado").value(true));

        mockMvc.perform(post("/api/v1/admin/subscriptions")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "proveedorId", prov.getId(),
                                "plan", "PRO_FACTURACION",
                                "estado", "ACTIVA"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.precioMensual").value(149.00))
                .andExpect(jsonPath("$.incluyeFacturacionSunat").value(true))
                .andExpect(jsonPath("$.incluyeGuiaRemision").value(false));

        Usuario cliente = usuarioRepository.findByCorreo("cliente.admin.test@compunex.com").orElseThrow();
        mockMvc.perform(patch("/api/v1/admin/users/" + cliente.getId() + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("estado", "BLOQUEADO", "motivo", "RUC observado"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("BLOQUEADO"));

        mockMvc.perform(patch("/api/v1/admin/users/" + cliente.getId() + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("estado", "SUSPENDIDO"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void sprintB03_moderacionConMotivoYCategoriasCrud() throws Exception {
        Producto prod = productoRepository.findAll().stream()
                .filter(p -> p.getFechaEliminacion() == null)
                .findFirst().orElseThrow();

        mockMvc.perform(patch("/api/v1/admin/products/" + prod.getId() + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "estado", "OCULTO_POR_ADMIN",
                                "motivo", "Precio fuera de mercado"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nuevoEstado").value("OCULTO_POR_ADMIN"));

        mockMvc.perform(patch("/api/v1/admin/products/" + prod.getId() + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("estado", "ACTIVO"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nuevoEstado").value("ACTIVO"));

        mockMvc.perform(get("/api/v1/admin/products?page=0&size=20")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.contenido[0].proveedorRazonSocial").isNotEmpty());

        Map<String, Object> catReq = Map.of(
                "id", "networking-test",
                "nombre", "Redes Empresariales Test",
                "icono", "Wifi",
                "descripcion", "Switches y routers B2B",
                "subcategorias", List.of("Switches PoE", "Routers Corporativos")
        );
        mockMvc.perform(post("/api/v1/admin/categories")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(catReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("networking-test"))
                .andExpect(jsonPath("$.subcategorias", hasSize(2)));

        mockMvc.perform(post("/api/v1/admin/categories")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(catReq)))
                .andExpect(status().isConflict());

        mockMvc.perform(patch("/api/v1/admin/categories/networking-test/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("estado", "INACTIVA"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("INACTIVA"));

        Categoria catConProductos = productoRepository.findAll().stream()
                .filter(p -> p.getFechaEliminacion() == null && p.getEstado() == EstadoProducto.ACTIVO && p.getCategoria() != null)
                .map(Producto::getCategoria)
                .findFirst().orElseThrow();
        mockMvc.perform(patch("/api/v1/admin/categories/" + catConProductos.getId() + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("estado", "INACTIVA"))))
                .andExpect(status().isConflict());
    }

    @Test
    void sprintB04_detallesOrdenYProveedor_200y404() throws Exception {
        PerfilProveedor prov = proveedorRepository.findAll().stream().findFirst().orElseThrow();
        mockMvc.perform(get("/api/v1/admin/providers/" + prov.getId())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.proveedorId").value(prov.getId()))
                .andExpect(jsonPath("$.suscripcionActual").exists())
                .andExpect(jsonPath("$.metricas").exists());

        mockMvc.perform(get("/api/v1/admin/providers/999999")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNotFound());

        Orden orden = ordenRepository.findAll().stream().findFirst().orElse(null);
        if (orden != null) {
            mockMvc.perform(get("/api/v1/admin/orders/" + orden.getId())
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.ordenId").value(orden.getId()))
                    .andExpect(jsonPath("$.subordenes").isArray());
        }

        mockMvc.perform(get("/api/v1/admin/orders/999999")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNotFound());
    }

    @Test
    void sprintB05_aprobacionYRechazoSolicitudesProveedor() throws Exception {
        Usuario u1 = usuarioRepository.save(new Usuario(
                "Solicitante Uno", "sol.uno@test.pe", passwordEncoder.encode("Pass123!"),
                RolUsuario.CLIENTE, EstadoUsuario.ACTIVO));
        SolicitudProveedor s1 = new SolicitudProveedor();
        s1.setUsuario(u1);
        s1.setRazonSocial("Nueva Tech Peru SAC");
        s1.setNombreComercial("Nueva Tech");
        s1.setRuc("20699887766");
        s1.setCorreoContacto("sol.uno@test.pe");
        s1.setTelefonoContacto("+51 987 000 111");
        s1.setCiudad("Cusco");
        s1.setDireccion("Av. El Sol 500");
        s1.setEstado("PENDIENTE");
        s1 = solicitudRepository.save(s1);

        mockMvc.perform(patch("/api/v1/admin/provider-applications/" + s1.getId() + "/approve")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("observacion", "Conforme"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("APROBADA"))
                .andExpect(jsonPath("$.proveedorIdCreado").isNumber());

        Usuario u2 = usuarioRepository.save(new Usuario(
                "Solicitante Dos", "sol.dos@test.pe", passwordEncoder.encode("Pass123!"),
                RolUsuario.CLIENTE, EstadoUsuario.ACTIVO));
        SolicitudProveedor s2 = new SolicitudProveedor();
        s2.setUsuario(u2);
        s2.setRazonSocial("Duplicada SAC");
        s2.setNombreComercial("Duplicada");
        s2.setRuc("20699887766");
        s2.setCorreoContacto("sol.dos@test.pe");
        s2.setTelefonoContacto("+51 987 000 222");
        s2.setCiudad("Lima");
        s2.setDireccion("Av. Arequipa 100");
        s2.setEstado("PENDIENTE");
        s2 = solicitudRepository.save(s2);

        mockMvc.perform(patch("/api/v1/admin/provider-applications/" + s2.getId() + "/approve")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isConflict());

        mockMvc.perform(patch("/api/v1/admin/provider-applications/" + s2.getId() + "/reject")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("motivo", ""))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(patch("/api/v1/admin/provider-applications/" + s2.getId() + "/reject")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("motivo", "RUC ya registrado en otra cuenta"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("RECHAZADA"))
                .andExpect(jsonPath("$.motivoRechazo").value("RUC ya registrado en otra cuenta"));
    }

    @Test
    void sprintB06_dashboardsAnaliticosYSeguridadRBAC() throws Exception {
        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tasaRecompraPorcentaje").isNumber())
                .andExpect(jsonPath("$.compradoresUnicos").isNumber());

        mockMvc.perform(get("/api/v1/admin/dashboard/commercial")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.indiceSubordenesPorOrden").isNumber())
                .andExpect(jsonPath("$.distribucionMetodosPago").isArray());

        mockMvc.perform(get("/api/v1/admin/dashboard/logistics")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cumplimientoSla24hPorcentaje").isNumber())
                .andExpect(jsonPath("$.rankingLogisticoProveedores").isArray());

        mockMvc.perform(get("/api/v1/admin/dashboard/commercial")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void sprintB07_auditoriaCsvYConfiguracionPlataforma() throws Exception {
        RegistroAuditoriaAdmin logEntry = new RegistroAuditoriaAdmin();
        logEntry.setTimestampEvento(Instant.now());
        logEntry.setIpOrigen("127.0.0.1");
        logEntry.setUsuarioCorreo("admin@compunex.com");
        logEntry.setAccion("ADMIN_PRODUCT_MODERATION");
        logEntry.setMetodo("AdminProductoServiceImpl.cambiarEstadoPublicacionAdmin(..)");
        logEntry.setResultado("OK");
        logEntry.setDuracionMs(12L);
        auditRepository.save(logEntry);

        mockMvc.perform(get("/api/v1/admin/audit-logs?accion=ADMIN_PRODUCT_MODERATION&page=0&size=20")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.contenido", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.contenido[0].accion").value("ADMIN_PRODUCT_MODERATION"));

        mockMvc.perform(get("/api/v1/admin/reports/audit.csv")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", containsString("text/csv")))
                .andExpect(header().string("Content-Disposition", containsString("attachment")));

        mockMvc.perform(get("/api/v1/admin/settings")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.igvPorcentaje").isNumber());

        AdminSettingsDTO validSettings = AdminSettingsDTO.builder()
                .igvPorcentaje(new BigDecimal("18.00"))
                .comisionMarketplacePorcentaje(new BigDecimal("4.00"))
                .tipoCambioUsdPen(new BigDecimal("3.780"))
                .tarifaPlanBasico(BigDecimal.ZERO)
                .tarifaPlanPro(new BigDecimal("149.00"))
                .tarifaPlanEnterprise(new BigDecimal("349.00"))
                .bannerAvisoGlobal("Mantenimiento programado domingo 02:00 AM")
                .modoMantenimientoInformativo(false)
                .build();

        mockMvc.perform(put("/api/v1/admin/settings")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validSettings)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.comisionMarketplacePorcentaje").value(4.00));

        validSettings.setIgvPorcentaje(new BigDecimal("-5.00"));
        mockMvc.perform(put("/api/v1/admin/settings")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validSettings)))
                .andExpect(status().isBadRequest());
    }
}
