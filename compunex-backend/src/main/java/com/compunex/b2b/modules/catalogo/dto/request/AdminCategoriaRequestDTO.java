package com.compunex.b2b.modules.catalogo.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public record AdminCategoriaRequestDTO(
        @Size(max = 50, message = "El slug de categoría no puede superar 50 caracteres")
        @Pattern(regexp = "^$|^[a-z0-9-]+$", message = "El slug solo permite minúsculas, números y guiones")
        String id,

        @NotBlank(message = "El nombre de categoría es obligatorio")
        @Size(min = 2, max = 100, message = "El nombre debe tener entre 2 y 100 caracteres")
        String nombre,

        @Size(max = 100, message = "El icono no puede superar 100 caracteres")
        String icono,

        @Size(max = 500, message = "La descripción no puede superar 500 caracteres")
        String descripcion,

        List<String> subcategorias
) {
}
