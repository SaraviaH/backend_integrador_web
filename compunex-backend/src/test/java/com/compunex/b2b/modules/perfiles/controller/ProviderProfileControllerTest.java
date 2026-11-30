package com.compunex.b2b.modules.perfiles.controller;

import com.compunex.b2b.modules.auth.entity.EstadoUsuario;
import com.compunex.b2b.modules.auth.entity.RolUsuario;
import com.compunex.b2b.modules.auth.entity.Usuario;
import com.compunex.b2b.modules.auth.repository.UsuarioRepository;
import com.compunex.b2b.modules.perfiles.dto.request.ActivarProveedorRequestDTO;
import com.compunex.b2b.modules.perfiles.dto.request.ActualizarPerfilProveedorRequestDTO;
import com.compunex.b2b.security.JwtTokenProvider;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ProviderProfileControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Test
    void activarProveedorYObtenerPerfil_clienteAutenticado_retorna200() throws Exception {
        Usuario cliente = new Usuario(
                "Cliente Prueba",
                "cliente.activar@test.com",
                passwordEncoder.encode("Secret123!"),
                RolUsuario.CLIENTE,
                EstadoUsuario.ACTIVO
        );
        usuarioRepository.save(cliente);

        String tokenCliente = jwtTokenProvider.generarTokenConRol(cliente.getCorreo(), RolUsuario.CLIENTE.name());

        ActivarProveedorRequestDTO request = ActivarProveedorRequestDTO.builder()
                .ruc("20551234567")
                .razonSocial("Distribuidora Norte SAC")
                .nombreComercial("Norte Tech")
                .telefonoContacto("987654321")
                .direccion("Av. Industrial 450")
                .ciudad("Trujillo")
                .descripcion("Mayorista de hardware")
                .build();

        String responseBody = mockMvc.perform(post("/api/v1/providers/me/activate")
                        .header("Authorization", "Bearer " + tokenCliente)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.proveedorId").isNumber())
                .andExpect(jsonPath("$.rol").value("PROVEEDOR"))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.tipoToken").value("Bearer"))
                .andExpect(jsonPath("$.expiraEnSegundos").value(86400))
                .andExpect(jsonPath("$.mensaje").isNotEmpty())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode json = objectMapper.readTree(responseBody);
        String tokenProveedor = json.get("token").asText();

        mockMvc.perform(get("/api/v1/providers/me/profile")
                        .header("Authorization", "Bearer " + tokenProveedor))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.proveedorId").isNumber())
                .andExpect(jsonPath("$.identificacionFiscal").value("20551234567"))
                .andExpect(jsonPath("$.razonSocial").value("Distribuidora Norte SAC"))
                .andExpect(jsonPath("$.nombreComercial").value("Norte Tech"))
                .andExpect(jsonPath("$.correoContacto").value("cliente.activar@test.com"))
                .andExpect(jsonPath("$.anosMercado").value("0 años"))
                .andExpect(jsonPath("$.verificado").value(false));
    }

    @Test
    void obtenerPerfil_sinRolProveedor_retorna403() throws Exception {
        Usuario cliente = new Usuario(
                "Solo Cliente",
                "solo.cliente@test.com",
                passwordEncoder.encode("Secret123!"),
                RolUsuario.CLIENTE,
                EstadoUsuario.ACTIVO
        );
        usuarioRepository.save(cliente);

        String tokenCliente = jwtTokenProvider.generarTokenConRol(cliente.getCorreo(), RolUsuario.CLIENTE.name());

        mockMvc.perform(get("/api/v1/providers/me/profile")
                        .header("Authorization", "Bearer " + tokenCliente))
                .andExpect(status().isForbidden());
    }

    @Test
    void actualizarPerfil_proveedorAutenticado_persisteYRetorna200() throws Exception {
        Usuario cliente = new Usuario(
                "Proveedor Editar",
                "proveedor.editar@test.com",
                passwordEncoder.encode("Secret123!"),
                RolUsuario.CLIENTE,
                EstadoUsuario.ACTIVO
        );
        usuarioRepository.save(cliente);

        String tokenCliente = jwtTokenProvider.generarTokenConRol(cliente.getCorreo(), RolUsuario.CLIENTE.name());

        ActivarProveedorRequestDTO activar = ActivarProveedorRequestDTO.builder()
                .ruc("20559876543")
                .razonSocial("Importadora Sur SAC")
                .nombreComercial("Sur Tech")
                .telefonoContacto("999111222")
                .direccion("Av. Sur 100")
                .ciudad("Arequipa")
                .descripcion("Hardware mayorista inicial")
                .build();

        String body = mockMvc.perform(post("/api/v1/providers/me/activate")
                        .header("Authorization", "Bearer " + tokenCliente)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(activar)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();

        String tokenProveedor = objectMapper.readTree(body).get("token").asText();

        ActualizarPerfilProveedorRequestDTO updateReq = ActualizarPerfilProveedorRequestDTO.builder()
                .nombreComercial("Sur Tech Enterprise")
                .telefonoContacto("+51 999 888 777")
                .direccion("Av. Ejército 750")
                .ciudad("Arequipa")
                .anosMercado("8 años")
                .descripcion("Mayorista especializado en servidores y redes")
                .politicaComercial("Despacho en 24 horas")
                .urlLogo("/api/v1/media/files/profiles/logo.png")
                .urlBanner("/api/v1/media/files/profiles/banner.png")
                .build();

        mockMvc.perform(put("/api/v1/providers/me/profile")
                        .header("Authorization", "Bearer " + tokenProveedor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombreComercial").value("Sur Tech Enterprise"))
                .andExpect(jsonPath("$.telefonoContacto").value("+51 999 888 777"))
                .andExpect(jsonPath("$.descripcion").value("Mayorista especializado en servidores y redes"))
                .andExpect(jsonPath("$.urlLogo").value("/api/v1/media/files/profiles/logo.png"))
                .andExpect(jsonPath("$.urlBanner").value("/api/v1/media/files/profiles/banner.png"));
    }
}
