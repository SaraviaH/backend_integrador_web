package com.compunex.b2b.modules.admin.entity;

import com.compunex.b2b.modules.auth.entity.Usuario;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "solicitudes_proveedor")
@Getter
@Setter
@NoArgsConstructor
public class SolicitudProveedor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(name = "razon_social", nullable = false, length = 200)
    private String razonSocial;

    @Column(name = "nombre_comercial", nullable = false, length = 200)
    private String nombreComercial;

    @Column(nullable = false, length = 20)
    private String ruc;

    @Column(name = "correo_contacto", nullable = false, length = 150)
    private String correoContacto;

    @Column(name = "telefono_contacto", nullable = false, length = 30)
    private String telefonoContacto;

    @Column(nullable = false, length = 100)
    private String ciudad;

    @Column(nullable = false, length = 300)
    private String direccion;

    @Column(name = "anos_mercado", length = 50)
    private String anosMercado;

    @Column(nullable = false, length = 20)
    private String estado = "PENDIENTE";

    @Column(name = "motivo_rechazo", length = 500)
    private String motivoRechazo;

    @Column(name = "revisado_por")
    private Long revisadoPor;

    @Column(name = "fecha_solicitud", nullable = false, updatable = false)
    private Instant fechaSolicitud = Instant.now();

    @Column(name = "fecha_revision")
    private Instant fechaRevision;
}
