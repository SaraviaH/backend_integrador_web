package com.compunex.b2b.modules.catalogo.controller;

import com.compunex.b2b.modules.catalogo.dto.request.AdminCategoriaEstadoRequestDTO;
import com.compunex.b2b.modules.catalogo.dto.request.AdminCategoriaRequestDTO;
import com.compunex.b2b.modules.catalogo.dto.response.AdminCategoriaResponseDTO;
import com.compunex.b2b.modules.catalogo.service.AdminCategoriaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/categories")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "12. Panel Administrativo - Categorías", description = "CRUD administrativo de categorías y subcategorías B2B")
@SecurityRequirement(name = "bearerAuth")
public class AdminCategoriaController {

    private final AdminCategoriaService adminCategoriaService;

    @GetMapping
    @Operation(summary = "Listar todas las categorías (activas e inactivas) con subcategorías y conteo real")
    public ResponseEntity<List<AdminCategoriaResponseDTO>> listar() {
        return ResponseEntity.ok(adminCategoriaService.listarCategoriasAdmin());
    }

    @PostMapping
    @Operation(summary = "Crear nueva categoría con subcategorías")
    public ResponseEntity<AdminCategoriaResponseDTO> crear(@Valid @RequestBody AdminCategoriaRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminCategoriaService.crearCategoria(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar nombre, icono, descripción y subcategorías de una categoría")
    public ResponseEntity<AdminCategoriaResponseDTO> actualizar(
            @PathVariable String id,
            @Valid @RequestBody AdminCategoriaRequestDTO request) {
        return ResponseEntity.ok(adminCategoriaService.actualizarCategoria(id, request));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Activar o desactivar una categoría (valida integridad si tiene productos activos)")
    public ResponseEntity<AdminCategoriaResponseDTO> cambiarEstado(
            @PathVariable String id,
            @Valid @RequestBody AdminCategoriaEstadoRequestDTO request) {
        return ResponseEntity.ok(adminCategoriaService.cambiarEstadoCategoria(id, request));
    }
}
