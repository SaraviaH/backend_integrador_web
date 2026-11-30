package com.compunex.b2b.modules.perfiles.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO de entrada para actualizar los datos comerciales del proveedor autenticado.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ActualizarPerfilProveedorRequestDTO {

    @NotBlank(message = "El nombre comercial es obligatorio")
    @Size(min = 3, max = 200, message = "El nombre comercial debe tener entre 3 y 200 caracteres")
    private String nombreComercial;

    @NotBlank(message = "El teléfono de contacto es obligatorio")
    @Size(max = 20, message = "El teléfono no puede superar 20 caracteres")
    @JsonAlias("telefono")
    private String telefonoContacto;

    @NotBlank(message = "La dirección es obligatoria")
    @Size(max = 300, message = "La dirección no puede superar 300 caracteres")
    private String direccion;

    @NotBlank(message = "La ciudad es obligatoria")
    @Size(max = 100, message = "La ciudad no puede superar 100 caracteres")
    private String ciudad;

    @Size(max = 50, message = "Los años en el mercado no pueden superar 50 caracteres")
    private String anosMercado;

    @Size(max = 4000, message = "La descripción es demasiado extensa")
    private String descripcion;

    @Size(max = 4000, message = "La política comercial es demasiado extensa")
    private String politicaComercial;

    @Size(max = 500, message = "La URL del logo no puede superar 500 caracteres")
    private String urlLogo;

    @Size(max = 500, message = "La URL del banner no puede superar 500 caracteres")
    private String urlBanner;
}
