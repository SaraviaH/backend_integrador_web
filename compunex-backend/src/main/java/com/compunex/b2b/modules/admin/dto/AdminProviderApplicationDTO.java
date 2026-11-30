package com.compunex.b2b.modules.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class AdminProviderApplicationDTO {
    private Long solicitudId;
    private Long usuarioId;
    private String razonSocial;
    private String nombreComercial;
    private String ruc;
    private String correoContacto;
    private String telefonoContacto;
    private String ciudad;
    private String direccion;
    private String anosMercado;
    private String estado;
    private String motivoRechazo;
    private Instant fechaSolicitud;
    private Instant fechaRevision;

    @Data
    @Builder
    public static class ApproveResponseDTO {
        private Long solicitudId;
        private String estado;
        private Long proveedorIdCreado;
        private String mensaje;
        private Instant fechaRevision;
    }

    @Data
    @Builder
    public static class RejectResponseDTO {
        private Long solicitudId;
        private String estado;
        private String motivoRechazo;
        private Instant fechaRevision;
    }
}
