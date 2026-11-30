package com.compunex.b2b.modules.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.List;

@Data
@Builder
public class AdminAuditLogPageDTO {
    private List<AuditItemDTO> contenido;
    private int pagina;
    private int tamano;
    private long totalElementos;
    private int totalPaginas;
    private boolean esUltima;

    @Data
    @Builder
    public static class AuditItemDTO {
        private Long id;
        private Instant timestamp;
        private String ip;
        private String usuario;
        private String accion;
        private String metodo;
        private String resultado;
        private long duracionMs;
    }
}
