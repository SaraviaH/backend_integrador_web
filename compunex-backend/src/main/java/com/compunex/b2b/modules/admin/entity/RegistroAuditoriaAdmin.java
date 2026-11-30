package com.compunex.b2b.modules.admin.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "registros_auditoria")
@Getter
@Setter
@NoArgsConstructor
public class RegistroAuditoriaAdmin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "timestamp_evento", nullable = false)
    private Instant timestampEvento = Instant.now();

    @Column(name = "ip_origen", length = 64)
    private String ipOrigen;

    @Column(name = "usuario_correo", nullable = false, length = 150)
    private String usuarioCorreo;

    @Column(nullable = false, length = 100)
    private String accion;

    @Column(length = 255)
    private String metodo;

    @Column(columnDefinition = "TEXT")
    private String parametros;

    @Column(nullable = false, length = 255)
    private String resultado;

    @Column(name = "duracion_ms", nullable = false)
    private long duracionMs = 0L;
}
