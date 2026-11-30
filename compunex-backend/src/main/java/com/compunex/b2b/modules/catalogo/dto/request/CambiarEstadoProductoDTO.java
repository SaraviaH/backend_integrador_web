package com.compunex.b2b.modules.catalogo.dto.request;

import com.compunex.b2b.modules.catalogo.entity.EstadoProducto;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CambiarEstadoProductoDTO(

        @NotNull(message = "El estado es obligatorio")
        EstadoProducto estado,

        @Size(max = 255, message = "El motivo de moderación no puede superar 255 caracteres")
        String motivo
) {
    public CambiarEstadoProductoDTO(EstadoProducto estado) {
        this(estado, null);
    }
}
