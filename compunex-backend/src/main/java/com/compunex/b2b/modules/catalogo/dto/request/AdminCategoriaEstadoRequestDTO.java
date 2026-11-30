package com.compunex.b2b.modules.catalogo.dto.request;

import jakarta.validation.constraints.NotBlank;

public record AdminCategoriaEstadoRequestDTO(
        @NotBlank(message = "El estado es obligatorio")
        String estado,
        Boolean force
) {
}
